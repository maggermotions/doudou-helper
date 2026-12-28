import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

extension HomeView {
    var closingWords: String {
        store.closing.isEmpty ? "" : (store.mandarin ? "谢谢" : "多谢」或「唔该")
    }

    /// One earlier exchange, small.
    func earlier(_ turn: ChatTurn) -> some View {
        VStack(spacing: D.Space.gap) {
            if !turn.hers.isEmpty {
                Text(turn.hers.simplified).sized(D.Text.body)
                    .padding(.horizontal, D.Space.edge).padding(.vertical, D.Space.gap)
                    .background(.chip, in: RoundedRectangle(cornerRadius: D.Radius.chip))
                    .frame(maxWidth: .infinity, alignment: .trailing)
            }
            Text(turn.his.simplified).sized(D.Text.body).lineLimit(4)
                .padding(.horizontal, D.Space.edge).padding(.vertical, D.Space.gap)
                .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.chip))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(Color.gold.opacity(0.6), lineWidth: 1))
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .foregroundStyle(D.quietInk)
    }

    /// While she writes: he waits above, and the writing bar is at the bottom of the same screen.
    var typingTop: some View {
        VStack(spacing: D.Space.inset) {
            SpeechBubble(tail: .bottom) {
                VStack(spacing: D.Space.inline) {
                    Text(assistant.typingEnglish ? "Please type in English" : "写给都都看").sized(D.Text.body)
                    if assistant.typingEnglish { Text("请对方打英文").sized(D.Text.body) } else { Text("中文或 English 都可以").sized(D.Text.body) }
                }
                .frame(minWidth: 220)
            }
            goat("GoatListening", height: 220)
        }
    }

    /// The bubble says what he is doing; the red button says what she does. (See STYLE.md.)
    var listening: some View {
        let closing = closingWords.components(separatedBy: "」或「").first ?? ""          // one word shown; the others still work
        return VStack(spacing: D.Space.inset) {
            SpeechBubble(tail: .bottom) {
                VStack(spacing: D.Space.inline) {
                    if assistant.hearingEnglish {
                        Text("Please speak now").sized(D.Text.talk, .semibold)
                        Text("请对方说英文").sized(D.Text.body)
                    } else if assistant.reminding {
                        Text("说完了吗？").sized(D.Text.body)
                        english("Finished?")
                        Text("说完就按红色按钮").sized(D.Text.body)
                    } else {
                        Text("都都在听，请说").sized(D.Text.body)
                        english("DouDou is listening. Speak now.")
                        if assistant.needsTap && !closing.isEmpty {
                            Text("说完可以说「\(closing)」").sized(D.Text.body)
                            english("Done? You can say 「\(closing)」")
                        }
                    }
                }
                .frame(minWidth: 220)
            }
            .zIndex(1)                    // the rings pass behind it
            if !assistant.heard.isEmpty { herBubble(assistant.heard).id("heard") }
            ListeningGoat(aiNote: assistant.aiNote, level: assistant.micLevel)
        }
    }

    var answer: some View {
        VStack(alignment: .leading, spacing: D.Space.inset) {
            ForEach(assistant.turns) { turn in earlier(turn) }
            Color.clear.frame(height: 0).id("now")
            if chatting {
                if !assistant.saidBefore.isEmpty { herBubble(assistant.saidBefore) }
            } else if !assistant.heard.isEmpty && (!assistant.tapped || !assistant.turns.isEmpty) {
                herWords
            }
            if assistant.phase == .thinking && !chatting && !assistant.replied {
                VStack(spacing: D.Space.inset) {
                    goat(assistant.aiNote ? "GoatAI" : "GoatThinking", height: 250)
                    if assistant.openingMicrophone {
                        Text("等一下，就可以说").sized(D.Text.body)
                        english("One moment, then speak")
                    } else {
                        WaitLine(english: store.showEnglish)
                    }
                    WaitingDots()
                }
                .frame(maxWidth: .infinity)
                .padding(.top, assistant.tapped ? 24 : 0)
            } else if let line = assistant.interpreted {
                goat("GooGooFuse", height: 220).frame(maxWidth: .infinity)          // one-off: Goo Goo translating, big
                interpreter(line)
            } else {
                if assistant.photo != nil || assistant.pose == "GooGooFuse" {          // a photo of hers, or how to translate: Goo Goo beside the words, so the list starts high
                    HStack(alignment: .center, spacing: D.Space.gap) {
                        goat("GooGooFuse", height: 134).frame(width: 140)          // one-off: Goo Goo beside the bubble
                        if !assistant.say.isEmpty { SpeechBubble(tail: nil) { answerWords(D.Text.body) } }          // nothing to tell her: no bubble
                    }
                } else if assistant.moon != nil {
                    gooGoo("咕咕通胜", "Goo Goo's Almanac", picture: evening ? "GooGooCompassNight" : "GooGooCompass")
                } else if let wifi = assistant.wifiStep {
                    wifiSteps(wifi)
                } else if assistant.pose == "GooGooScrolls" {
                    gooGoo("咕咕教你", "Goo Goo's How-to", picture: evening ? "GooGooNight" : "GooGooReading")
                } else if !assistant.rateRows.isEmpty {
                    goat("GoatMoney", height: 220).frame(maxWidth: .infinity)          // one-off: the money picture's size
                    if assistant.rateRows.count > 1 {
                        answerWords(D.Text.body, centered: true)          // no bubble: the table below says it all
                    } else {
                        SpeechBubble(tail: .top) { answerWords(D.Text.body) }          // the one she asked for, said aloud
                    }
                } else if assistant.weather != nil {
                    // the weather card below carries his face and words
                } else if assistant.say.count > [80, 60, 40][min(2, max(0, store.textSize))] {          // a long answer gets the whole width
                    answering
                    SpeechBubble(tail: .top) { answerWords(D.Text.body) }
                } else {
                    HStack(alignment: .center, spacing: D.Space.section) {
                        answering
                        SpeechBubble(tail: nil) { answerWords(D.Text.body) }
                    }
                }
                if let weather = assistant.weather { weatherCard(weather) }
                if !assistant.cityWeather.isEmpty { cityCard }
                if let steps = assistant.steps { StepsView(card: steps).id(steps.asked) }
                if !assistant.rateRows.isEmpty {
                    RateTable(rows: assistant.rateRows, amount: assistant.rateAmount, english: store.showEnglish) { typingAmount = $0 }
                        .id(assistant.rateRows.map(\.code).joined() + String(assistant.rateAmount))          // a new ask starts the box again
                        .id("rates")
                }
                if assistant.recipesOpen { recipeCard }
                if let trip = assistant.trip, let step = assistant.tripStep { TripCard(trip: trip, now: step, english: store.showEnglish) { assistant.goToStep($0) } }
                if let asked = assistant.alarmAsked { alarmWheels(asked).id("picker") }
                if let plan = assistant.flight, let answer = assistant.brain.flight(plan) {
                    FlightPicker(plan: plan, english: store.showEnglish, answer: answer, find: { assistant.brain.flightCities($0) },
                                 change: { assistant.changeFlight($0) }, typing: { assistant.say = "打城市名。" }, search: { assistant.searchFlights() },
                                 ideas: { assistant.searchIdeas(month: $0, price: $1) }, next: { assistant.openNext($0) },
                                 bestMonth: { assistant.searchBestMonth($0) })
                        .id("flight")
                }
                if assistant.calculatorOpen { CalculatorCard(english: store.showEnglish) { assistant.speak((store.mandarin ? "等于 " : "等於 ") + $0) { AudioSession.release() } }.id("calculator") }
                if assistant.timerOpen { TimerPicker(english: store.showEnglish, presets: timerPresets.map { ($0.label.simplified, $0.text) }, preset: { assistant.run($0.1, shown: $0.0) }) { assistant.startTimer($0) }.id("picker") }
                if assistant.abilitiesOpen { AbilitiesCard(done: Array(store.done.prefix(8)), english: store.showEnglish, again: { done in assistant.fromList { assistant.again(done) } }, settings: { showFamily = true }, usual: store.usualFeatures) { item in assistant.fromList { item.opensList ? assistant.showList() : assistant.run(item.start, shown: item.name) } } }
                if let moon = assistant.moon { MoonCard(month: moon, english: store.showEnglish, turn: { assistant.turnMoon(by: $0) }, find: { assistant.showGoodDays($0) }) }
                if let weather = assistant.weather {
                    VStack(spacing: D.Space.inline) {          // the day buttons sit right on the hours they switch
                        weatherDays(weather)
                        if !weather.hours.isEmpty { hourList(weather.hours) }
                    }
                }
                if !assistant.buses.isEmpty { busCard(assistant.buses) }
                ForEach(assistant.nearStops) { stop in nearStop(stop) }
                if let photo = assistant.photo { photoWords(photo) }
                if !assistant.subway.isEmpty { subwayCard }
                if !assistant.shopping.isEmpty { shoppingCard }
            }
            if assistant.phase == .thinking && !chatting && assistant.replied { WaitingDots().frame(maxWidth: .infinity) }
        }
    }

    func alarmWheels(_ asked: String) -> some View {
        VStack(spacing: D.Space.gap) {
            AlarmPicker(asked: asked, english: store.showEnglish, start: assistant.alarmEditing) { alarm in
                let when = assistant.alarmWords(alarm)
                return when.day + " " + when.time
            } save: { alarm in
                assistant.pickAlarm(alarm, asked: asked)
            }
            CancelButton(english: store.showEnglish) { assistant.showList() }
        }
    }

    /// Joining a Wi-Fi: one step per screen, its drawing under the words. Swipe left for the next, right for the one before.
    func wifiSteps(_ step: Int) -> some View {
        let words = assistant.say.simplified.replacingOccurrences(of: "^第.{1,2}步[:：]", with: "", options: .regularExpression)
        return VStack(spacing: D.Space.gap) {
            HStack(spacing: D.Space.inset) {
                Image("GooGooFace").resizable().scaledToFit().frame(width: 64, height: 64).accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 0) {
                    Text("连 Wi-Fi").sized(D.Text.screenTitle, .semibold).foregroundStyle(Color.deepRed)
                    Text("第 \(step + 1) 步，共 \(WifiPicture.stepCount) 步").sized(D.Text.note, .semibold)
                }
                Spacer(minLength: 0)
            }
            Text(words).sized(D.Text.body).lineSpacing(4).frame(maxWidth: .infinity, alignment: .leading)
                .contentShape(Rectangle())
                .onTapGesture { if assistant.phase == .idle { assistant.repeatLast() } }
            WifiPicture(step: step, english: store.showEnglish)
            HStack(spacing: D.Space.gap) {
                ForEach(0..<WifiPicture.stepCount, id: \.self) { Circle().fill($0 == step ? Color.jade : Color.gold.opacity(0.5)).frame(width: 10, height: 10) }
            }
            .padding(.top, D.Space.line)
        }
        .frame(maxWidth: .infinity)
        .contentShape(Rectangle())
        .simultaneousGesture(DragGesture(minimumDistance: 30).onEnded { drag in
            guard abs(drag.translation.width) > abs(drag.translation.height) * 2 else { return }
            if drag.translation.width < -40, step < WifiPicture.stepCount - 1 { assistant.run("下一步", shown: "下一步") }
            else if drag.translation.width > 40, step > 0 { assistant.run("上一步", shown: "上一步") }
        })
    }

    /// 咕咕, who keeps the almanac and the family's how-tos. Only on those pages; 都都 still does the talking out loud.
    func gooGoo(_ title: String, _ inEnglish: String, picture: String) -> some View {
        VStack(spacing: D.Space.gap) {
            VStack(spacing: 0) {
                Text(title).sized(D.Text.screenTitle, .semibold).foregroundStyle(Color.deepRed)
                    .accessibilityAddTraits(.isHeader)
                english(inEnglish)
            }
            // Hidden 都都 sits beside the title, lifted into the page's top padding. The row is tall enough to hold him, so he never covers the words below.
            .frame(maxWidth: .infinity, minHeight: HideAndSeek.size - D.Space.inline)
            .overlay(alignment: .topTrailing) { if seek.spot == .top { hiddenDouDou.offset(y: -D.Space.inline) } }
            .zIndex(1)
            HStack(alignment: .center, spacing: D.Space.section) {
                goat(picture, height: 156).modifier(Hop(when: assistant.cheered))
                SpeechBubble(tail: nil) { answerWords(D.Text.body) }
            }
        }
        .frame(maxWidth: .infinity)
        .zIndex(1)          // caught, he pops up over what is below
    }

    /// 都都 in the picture that goes with this answer.
    @ViewBuilder var answering: some View {
        if assistant.aiNote {
            goat("GoatAI", height: 142).frame(width: 98)          // the AI is helping: he wears his AI armour
        } else if assistant.flight != nil {
            goat("GoatVacation", height: 140).frame(width: 140).modifier(Hop(when: assistant.cheered))          // one-off: both off on holiday, as wide as Goo Goo beside a photo
        } else if assistant.abilitiesOpen && assistant.pose.isEmpty {
            Image("DouDouFrame")
                .resizable()
                .scaledToFit()
                .frame(width: 98, height: 98)
                .accessibilityHidden(true)
        } else if assistant.pose.isEmpty {
            Image("GoatFace")
                .resizable()
                .scaledToFill()
                .frame(width: 88, height: 88)
                .clipShape(Circle())
                .overlay(Circle().stroke(Color.gold, lineWidth: 1.5))
                .frame(width: 98)          // the same slot as the full-body goat, so the bubble always starts at the same place
                .accessibilityHidden(true)
                .modifier(ThumbsUpPicture(when: assistant.thumbsUp))
        } else {
            goat(assistant.pose, height: 142).frame(width: 98).modifier(Hop(when: assistant.cheered)).modifier(ThumbsUpPicture(when: assistant.thumbsUp))
        }
    }

    func answerWords(_ size: CGFloat, centered: Bool = false) -> some View {
        // The question, and the bus after this one, get their own line.
        let words = assistant.say.simplified.replacingOccurrences(of: "，对不对？", with: "。\n对不对？").replacingOccurrences(of: "。下一班", with: "。\n下一班")
        return VStack(alignment: centered ? .center : .leading, spacing: D.Space.gap) {
            Text(words).sized(size).lineSpacing(5).multilineTextAlignment(centered ? .center : .leading)
                .contentShape(Rectangle())
                .onTapGesture { if assistant.phase == .idle { assistant.repeatLast() } }          // press his words to hear them again
                .accessibilityHint("按一下再听一次")
            english(assistant.english)
            if store.showEnglish && !assistant.heard.isEmpty && !assistant.tapped && assistant.interpreted == nil {
                Button { assistant.markWrong() } label: {
                    Text(assistant.marked ? "Saved for fixing" : "Not what I meant").sized(D.Text.small).underline(!assistant.marked)
                        .foregroundStyle(assistant.marked ? Color.jade : D.quietInk)
                        .frame(minHeight: D.Tap.min)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
        .frame(maxWidth: .infinity, alignment: centered ? .center : .leading)
    }

    var herWords: some View { herBubble(assistant.heard) }

    func herBubble(_ said: String) -> some View {
        VStack(alignment: .leading, spacing: D.Space.line) {
            Text(said.simplified).sized(D.Text.body)          // her own words: body, regular
            if store.showEnglish && assistant.phase != .listening && !said.isEnglish {
                LiveEnglish(chinese: assistant.plainChinese(said)).id(said)
            }
        }
            .padding(.horizontal, D.Space.edge)
            .padding(.vertical, D.Space.inset)
            .background(Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.bubble))          // her words are a speech bubble: 18 pt corners
            .frame(maxWidth: .infinity, alignment: .trailing)
    }
}
