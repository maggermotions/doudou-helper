import XCTest

/// Screen tests. Run with ⌘U on an iPhone SIMULATOR (not the real phone).
/// GitHub runs only testHome, testAnswerAndTyping, testFeatureList and testAlarm (build.yml).
/// The rest run on the Mac when their feature changes (README "Automatic builds").
/// Each test saves pictures into the project's `_shots` folder, so the screens can be reviewed after every update,
/// and checks a few rules from STYLE.md that a person would otherwise have to spot by eye.
final class ScreenTests: XCTestCase {
    var app: XCUIApplication!

    /// The project folder on the Mac, worked out from where this file is.
    static let shots: URL = {
        let folder = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("_shots")
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        return folder
    }()

    override func setUp() {
        continueAfterFailure = true
        app = XCUIApplication()
        // These override the saved settings for the test only: no setup screen, no guide, silent, Cantonese, no AI.
        addUIInterruptionMonitor(withDescription: "permission") { alert in
            for word in ["Allow While Using App", "Allow", "OK", "Don’t Allow"] where alert.buttons[word].exists { alert.buttons[word].tap(); return true }
            return false
        }
    }

    // MARK: helpers

    func start(guide: Bool = false) {
        app.launchArguments = ["-setupDone", "YES", "-tourDone", guide ? "NO" : "YES", "-muted", "YES", "-mandarin", "NO", "-smart", "NO", "-showEnglish", "NO"]
        app.launch()
        XCTAssertTrue(app.descendants(matching: .any)["talk"].waitForExistence(timeout: 10), "the red button never appeared")
        sleep(2)          // the opening picture fades
    }

    func shot(_ name: String) {
        let picture = XCUIScreen.main.screenshot()
        try? picture.pngRepresentation.write(to: Self.shots.appendingPathComponent(name + ".png"))
        let keep = XCTAttachment(screenshot: picture)
        keep.name = name
        keep.lifetime = .keepAlways
        add(keep)
    }

    var keyboardButton: XCUIElement { app.buttons["keyboard"] }

    /// Types a sentence to DouDou the way she would: keyboard button, words, send.
    func say(_ words: String) {
        XCTAssertTrue(keyboardButton.waitForExistence(timeout: 8), "no keyboard button before typing: \(words)")
        keyboardButton.tap()
        let field = app.textFields["typeField"]
        XCTAssertTrue(field.waitForExistence(timeout: 5), "the typing bar did not appear")
        field.tap()
        field.typeText(words + "\n")          // Return sends, like her pressing the blue key
        sleep(3)          // he thinks and answers (muted, so no speech to wait for)
    }

    /// STYLE.md rules a picture can't prove: nothing wider than the screen, nothing she can press under 42 pt tall (the approved chip height) or 44 pt wide.
    func checkLayout(_ screen: String) {
        let window = app.windows.firstMatch.frame
        // The iPhone's own controls are drawn by iOS and can't be resized: the navigation bar's buttons and a list's reorder handles.
        let systemBar = app.navigationBars.buttons.allElementsBoundByIndex.map(\.frame)
        var small: [String] = [], outside: [String] = []
        for button in app.buttons.allElementsBoundByIndex where button.exists {
            let f = button.frame
            // A button that is gone or still sliding in has no frame; asking if it is hittable then fails the test.
            guard f.minX.isFinite, f.minY.isFinite, f.width > 0, f.height > 0, button.isHittable else { continue }
            let name = button.label.isEmpty ? button.identifier : button.label
            if systemBar.contains(f) || name.hasPrefix("Reorder") { continue }
            if f.height < 41.5 || f.width < 43.5 { small.append("\(name) \(Int(f.width))×\(Int(f.height))") }
            if f.minX < window.minX - 1 || f.maxX > window.maxX + 1 { outside.append(name) }
        }
        XCTAssertTrue(outside.isEmpty, "[\(screen)] wider than the screen: \(outside)")
        XCTAssertTrue(small.isEmpty, "[\(screen)] under 42 pt tall or 44 pt wide: \(small)")
        XCTAssertEqual(app.buttons.matching(identifier: "keyboard").count <= 1, true, "[\(screen)] more than one keyboard button")
    }

    // MARK: screens

    func testHome() {
        start()
        shot("01-home")
        XCTAssertTrue(keyboardButton.exists, "keyboard button missing on home")
        checkLayout("home")
    }

    func testAnswerAndTyping() {
        start()
        say("八十四加二十")
        shot("02-answer-sum")
        checkLayout("answer")
        // The keyboard is still there after an answer, and pressing it keeps what he said on screen.
        XCTAssertTrue(keyboardButton.waitForExistence(timeout: 5), "keyboard button gone after an answer")
        let said = app.staticTexts.allElementsBoundByIndex.filter { $0.label.contains("104") }.count
        keyboardButton.tap()
        XCTAssertTrue(app.textFields["typeField"].waitForExistence(timeout: 5))
        shot("03-typing-open")
        let stillThere = app.staticTexts.allElementsBoundByIndex.filter { $0.label.contains("104") }.count
        XCTAssertTrue(said == 0 || stillThere > 0, "the answer disappeared when the typing bar opened")
        XCTAssertTrue(app.buttons.matching(identifier: "talkInstead").firstMatch.exists, "no way back to talking from the typing bar")
    }

    func testFeatureList() {
        start()
        say("你識做咩")
        shot("04-feature-list")
        checkLayout("feature list")
        // The tabs: 常用 first; pressing another tab shows that group.
        let goOut = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "去哪里")).firstMatch
        XCTAssertTrue(goOut.waitForExistence(timeout: 3), "no 去哪里 tab in the feature list")
        goOut.tap()
        sleep(1)
        shot("04b-feature-list-go-out")
        XCTAssertTrue(app.staticTexts["天气"].exists, "天气 is not on the 去哪里 tab")
        checkLayout("feature list tab")
    }

    /// Mac only (not on GitHub): swiping sideways on the feature list turns the page. Try it on the phone too.
    func testFeatureListSwipe() {
        start()
        say("你識做咩")
        let goOut = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "去哪里")).firstMatch
        XCTAssertTrue(goOut.waitForExistence(timeout: 3), "no 去哪里 tab in the feature list")
        goOut.tap()
        sleep(1)
        // Swiping sideways turns the page, like pressing the next tab.
        // A slow swipe from the middle of a row: many touch points, like a finger, so the CI simulator cannot miss it.
        let row = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "天气")).firstMatch
        XCTAssertTrue(row.exists, "no 天气 row on the 去哪里 tab")
        row.swipeLeft(velocity: .slow)
        sleep(1)
        shot("04c-feature-list-swiped")
        // The 提醒 page has 闹钟 and 吃药提醒; the 去哪里 page has neither.
        let alarms = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "闹钟")).firstMatch
        // If it fails, say in one line what was on screen, so the CI log shows whether the page turned at all.
        let turned = alarms.waitForExistence(timeout: 3)
        let seen = turned ? "" : app.buttons.allElementsBoundByIndex.prefix(30).map { String($0.label.prefix(12)) }.joined(separator: " | ")
        XCTAssertTrue(turned, "swiping left on 去哪里 did not open the next tab, 提醒. Buttons on screen: \(seen)")
    }

    func testCalculator() {
        start()
        say("計數換錢")
        shot("05-calculator")
        for key in ["正数负数切换", "点", "0", "等于"] { XCTAssertTrue(app.buttons[key].exists, "calculator key missing: \(key)") }
        checkLayout("calculator")
    }

    /// Plane tickets, pressed all the way to 啱唔啱 (Google's page itself is not opened).
    func testFlights() {
        start()
        say("搵機票")
        shot("12-flight-where")
        XCTAssertTrue(app.buttons["其他"].waitForExistence(timeout: 5), "no 其他 chip on the plane ticket card")
        XCTAssertTrue(app.buttons["还没想好？看价钱找地方"].exists, "no way in without a city")
        let city = app.buttons["广州"]
        XCTAssertTrue(city.waitForExistence(timeout: 5), "no city chips on the plane ticket card")
        city.tap()
        sleep(1)
        shot("12b-flight-month")
        for words in ["3月", "1 人", "最便宜"] {
            XCTAssertTrue(app.buttons[words].waitForExistence(timeout: 5), "no \(words) chip")
            app.buttons[words].tap()
            sleep(1)
        }
        shot("12c-flight-confirm")
        XCTAssertTrue(app.buttons["啱，帮我找机票"].waitForExistence(timeout: 5), "the card did not reach 啱唔啱")
    }

    func testAlarm() {
        start()
        say("設鬧鐘")
        shot("06-alarm")
        XCTAssertTrue(app.buttons["取消"].waitForExistence(timeout: 3), "no way out of the alarm wheels")
        checkLayout("alarm")
        let weekdays = app.buttons["周一至五"]
        if weekdays.waitForExistence(timeout: 3) {
            weekdays.tap()
            sleep(1)
            shot("06b-alarm-repeat")
            XCTAssertTrue(app.buttons["Monday"].exists, "the day letters did not appear for a repeating alarm")
            checkLayout("alarm repeating")
        }
    }

    func testWeather() {
        start()
        say("今日天氣")
        sleep(3)          // the forecast comes from the internet
        shot("11-weather")
        checkLayout("weather")
    }

    func testTimer() {
        start()
        say("計時")
        shot("07-timer")
        checkLayout("timer")
    }

    func testTodo() {
        start()
        say("記低買牛奶")
        shot("08-todo-saved")
        say("睇清單")
        shot("09-todo-list")
        checkLayout("to-do list")
    }

    func testDirections() {
        start()
        say("帶我去")
        shot("10-directions")
        checkLayout("directions")
    }

    func testGuide() {
        start(guide: true)
        let next = app.buttons["tourNext"]
        XCTAssertTrue(next.waitForExistence(timeout: 12), "the guide did not start")
        for step in 1...11 {
            shot(String(format: "20-guide-%02d", step))
            checkLayout("guide step \(step)")
            guard next.exists, next.isHittable else { break }
            next.tap()
            sleep(2)
            if app.buttons["tourNo"].exists && step > 8 { break }          // the optional last part
        }
        if app.buttons["tourSkip"].exists { app.buttons["tourSkip"].tap() }
        sleep(1)
        XCTAssertFalse(app.buttons["tourNext"].exists, "the guide did not end with 跳过")
        shot("29-guide-ended")
    }

    /// 做法: Goo Goo's list, a new guide, its edit mode and the reading view. Photos and the camera need a person, so none here.
    func testHowTo() {
        start()
        say("打開做法")
        let new = app.buttons["guideNew"]
        XCTAssertTrue(new.waitForExistence(timeout: 8), "saying 打開做法 did not open Goo Goo's How To list")
        shot("30-howto-list")
        checkLayout("how-to list")
        new.tap()
        let name = app.textFields["guideName"]
        XCTAssertTrue(name.waitForExistence(timeout: 5), "+ 新做法 did not open the new guide screen")
        name.tap()
        name.typeText("Washer")
        let step = app.textFields["guideStep0"]
        if step.waitForExistence(timeout: 3) {
            step.tap()
            step.typeText("按绿色的按钮")
        }
        shot("31-howto-new")
        app.buttons["guideSave"].tap()
        let done = app.buttons["guideEditDone"]
        XCTAssertTrue(done.waitForExistence(timeout: 5), "Save did not open edit mode")
        sleep(1)
        shot("32-howto-edit")
        checkLayout("how-to edit")
        done.tap()
        XCTAssertTrue(app.buttons["guideEdit"].waitForExistence(timeout: 5), "Done in edit mode did not go back to the guide")
        XCTAssertTrue(app.staticTexts["按绿色的按钮"].exists, "the step's words are not in the reading view")
        shot("33-howto-read")
        checkLayout("how-to reading view")
    }
}
