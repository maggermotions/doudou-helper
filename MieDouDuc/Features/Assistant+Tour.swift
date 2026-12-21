import SwiftUI

/// Which real thing on the screen the guide points at, with a bobbing hand.
enum TourTarget { case talk, list, back, keyboard, tiles }

/// One step of the first-time guide. DouDou says it, the card shows it.
struct TourStep {
    let say: String            // his voice, Cantonese
    let sayMandarin: String
    let show: String           // on the card, in standard written Chinese
    let english: String
    let button: String         // the button on the card; she can also swipe the card
    var tries = false          // she does something real; the step moves on by itself once he has answered
    var target: TourTarget? = nil
    var choice = false         // the card asks yes or no instead of showing one button
    var needsAI = false        // about the AI's help: left out when the family has not turned it on
    var needsHome: Bool { target == .list || target == .tiles }          // pointing at something on the home page
}

/// The first-time guide. It starts by itself the first time she uses the app, and she or the family can start it again.
enum Tour {
    static let listStep = 4          // the step where the list button on the home page is pointed at
    static let steps: [TourStep] = [
        TourStep(say: "你好呀!我叫咩都得,你可以叫我都都。我係一隻山羊。我嚟教你點樣用我,好簡單㗎。",
                 sayMandarin: "你好呀!我叫咩都得,你可以叫我都都。我是一隻山羊。我來教你怎麼用我,很簡單的。",
                 show: "你好！我叫咩都得，你可以叫我都都。我来教你怎么用我，很简单。",
                 english: "I'm Mie Dou Duc. You can call me DouDou. I'll show you how to use me.", button: "开始"),
        TourStep(say: "撳一下面個紅色掣,問我:今日天氣點呀?講完停一停,我就知道。",
                 sayMandarin: "按一下下面的紅色按鈕,問我:今天天氣怎麼樣?說完停一停,我就知道。",
                 show: "按一下下面的红色按钮，问：今天天气怎么样？说完停一停，我就知道。",
                 english: "Press the red button and ask: how is the weather today? Pause when you finish, and he knows.", button: "下一步", tries: true, target: .talk),
        TourStep(say: "好叻!再撳紅色掣,問我:香港而家幾點?講完加句「唔該」,我即刻答你。",
                 sayMandarin: "很好!再按紅色按鈕,問我:香港現在幾點?說完加一句「唔該」,我馬上回答你。",
                 show: "太好了！再按红色按钮，问：香港现在几点？说完加一句「唔该」，我马上回答你。",
                 english: "Great! Press again and ask: what time is it in Hong Kong? Add mm goi at the end and he answers straight away.", button: "下一步", tries: true, target: .talk),
        TourStep(say: "你都可以打字。睇,呢個鍵盤圖案喺紅色掣右邊。想打字就撳佢,唔使而家試。",
                 sayMandarin: "你也可以打字。看,這個鍵盤圖案在紅色按鈕右側。想打字就按它,現在不用試。",
                 show: "你也可以打字。看，这个键盘图案在红色按钮右侧。想打字就按它，现在不用试。",
                 english: "You can type too. This keyboard icon sits to the right of the red button. Press it whenever you'd rather type. No need to try it now.", button: "下一步", target: .keyboard),
        TourStep(say: "好叻!而家撳呢個掣「看都都的本領」。",
                 sayMandarin: "很好!現在按這個按鈕「看都都的本領」。",
                 show: "太好了！现在按那个「看都都的本领」按钮。",
                 english: "Great! Now press the button: \"See the list\".", button: "下一步", target: .list),
        TourStep(say: "呢度就係我識做嘅嘢。撳任何一行,就會教你點樣講。唔知講咩嘅時候,就睇呢度。",
                 sayMandarin: "這裡就是我會做的事。按任何一行,就會教你怎麼說。不知道說什麼的時候,就看這裡。",
                 show: "这里就是我会做的事。按任何一行，就会教你怎么说。不知道说什么，就看这里。",
                 english: "This is everything I can do. Press any row and it shows you what to say.", button: "下一步"),
        TourStep(say: "主頁仲有三個掣:Bus、天氣同 To-Dos,你都可以撳。",
                 sayMandarin: "主頁還有三個按鈕:Bus、天氣和 To-Dos,你也可以按。",
                 show: "主页还有三个按钮：Bus、天气和 To-Dos，你也可以按。",
                 english: "The home page has three more buttons: Bus, Weather and To-Dos. You can press them too.", button: "下一步", target: .tiles),
        TourStep(say: "如果你覺得我聽唔明,撳紅色掣,講「搵救兵」,我就叫 AI 嚟幫手。試下講啦。",
                 sayMandarin: "如果你覺得我聽不明白,按紅色按鈕,說「搵救兵」,我就叫 AI 來幫忙。試著說說看。",
                 show: "如果觉得我听不明白，按红色按钮，说「搵救兵」，我就叫 AI 来帮忙。试着说说看。",
                 english: "If you think I don't understand, press the red button and say 'find backup'. I'll call the AI to help. Try it.", button: "下一步", tries: true, target: .talk, needsAI: true),
        TourStep(say: "用 AI 幫手嘅時候要小心:唔好講個人或者敏感嘅資料,例如藥、銀行、密碼同電話號碼。幫完手,你講「搞掂喇」,救兵就走。",
                 sayMandarin: "用 AI 幫忙的時候要小心:不要說個人或敏感的資料,例如藥、銀行、密碼和電話號碼。幫完忙,你說「搞掂喇」,救兵就走。",
                 show: "用 AI 帮忙时要小心：不要说个人或敏感的资料，例如药、银行、密码和电话号码。帮完忙，你说「搞掂喇」，救兵就走。",
                 english: "Be careful while the AI helps: don't share personal or sensitive information, such as medicine, bank, passwords or phone numbers. When you are done, say 'all done' and the backup leaves.", button: "下一步", needsAI: true),
        TourStep(say: "最後,想唔想學點樣用「咕咕教你」呢?我同你示範:點樣用都都。",
                 sayMandarin: "最後,想不想學怎麼用「咕咕教你」呢?我示範給你看:怎麼用都都。",
                 show: "最后，想不想学怎么用「咕咕教你」？我示范给你看：怎么用都都。",
                 english: "Last one: would you like to learn how to use Goo Goo's How-to, shown with how to use DouDou?", button: "要", choice: true),
        TourStep(say: "撳紅色掣,問我:點用都都?咕咕就會一步一步教你。",
                 sayMandarin: "按紅色按鈕,問我:怎麼用都都?咕咕就會一步一步教你。",
                 show: "按红色按钮，问：怎么用都都？咕咕就会一步一步教你。",
                 english: "Press the red button and ask: how do I use DouDou? Goo Goo will show you step by step.", button: "完成", tries: true, target: .talk)
    ]
}

extension Assistant {
    /// The first time she uses the app. Waits a moment so the screen is up before he speaks.
    func startTourIfNeeded() {
        guard !store.tourDone, tourStep == nil else { return }
        startTourSoon()
    }

    func startTourSoon() {
        guard !tourStarting, tourStep == nil else { return }          // two screens asking at once must not start it twice
        tourStarting = true
        Task {
            try? await Task.sleep(for: .seconds(1))
            tourStarting = false
            guard tourStep == nil else { return }
            startTour()
        }
    }

    func startTour() {
        goHome()                          // always from a clean home screen
        tourWaiting = false
        tourStep = 0
        sayTourStep()
    }

    func sayTourStep() {
        guard let i = tourStep, Tour.steps.indices.contains(i) else { return }
        let step = Tour.steps[i]
        speak(spoken(step.say, step.sayMandarin), evenIfMuted: true)
    }

    /// A step is left behind cleanly: the microphone, any answer on its way and any open question belong to the step she is leaving.
    private func leaveStep() {
        tourWaiting = false
        beginTurn()
        speaker.stop()
        pending = nil
        AudioSession.release()
    }

    /// The step in that direction. The steps about the AI are left out when the family hasn't turned the AI on.
    private func tourIndex(from i: Int, by direction: Int) -> Int? {
        var j = i + direction
        while Tour.steps.indices.contains(j) {
            if !(Tour.steps[j].needsAI && !store.smart) { return j }
            j += direction
        }
        return nil
    }

    private func arrive(at j: Int) {
        tourStep = j
        let target = Tour.steps[j].target
        if Tour.steps[j].needsHome { goHome() }          // the list button and the three buttons are on the home page
        else if target == .back, !abilitiesOpen { run("你識做咩", shown: "都都会做什么？") }          // Back only shows off the home page
        sayTourStep()
    }

    func nextTourStep() {
        guard let i = tourStep else { return }
        leaveStep()
        if let j = tourIndex(from: i, by: 1) { arrive(at: j) } else { finishTour() }
    }

    /// Swiping the card back.
    func previousTourStep() {
        guard let i = tourStep, let j = tourIndex(from: i, by: -1) else { return }
        leaveStep()
        arrive(at: j)
    }

    func finishTour() {
        tourStep = nil
        leaveStep()
        store.tourDone = true
        assistLeft = 0; aiNote = false; aiLog = []          // the AI's extra help from the exercise ends with the guide
        goHome()          // whatever the exercises left on screen goes
        speak(spoken("好叻!你識用喇。有咩事,撳紅色掣叫我就得。放心,點撳都唔會整壞。", "太好了!你學會了。有事按紅色按鈕叫我就行。放心,怎麼按都不會弄壞。"), evenIfMuted: true)
    }

    func skipTour() {
        assistLeft = 0; aiNote = false; aiLog = []
        tourStep = nil
        leaveStep()
        store.tourDone = true
        goHome()
    }

    /// He has just answered something she asked. If the guide was waiting for that, it moves on once he stops talking.
    func tourReplied() {
        guard let i = tourStep, Tour.steps.indices.contains(i), Tour.steps[i].tries, misses == 0, pending == nil else { return }      // not when he didn't understand her, or is still asking her something
        tourWaiting = true
        moveOnIfStuck(from: i)
    }

    /// The list step: the glowing button, 下一步 and a swipe all do this. It opens the list (silently, so there is no speech to wait for),
    /// then moves to the next step. If the list is already open it just moves on.
    func openListForTour() {
        guard tourStep == Tour.listStep else { return }
        if !abilitiesOpen { run("你識做咩", shown: "都都会做什么？") }
        Task {
            try? await Task.sleep(for: .seconds(abilitiesOpen ? 0.1 : 1.2))
            if tourStep == Tour.listStep { nextTourStep() }
        }
    }

    /// If his answer never finishes (he is muted, or the speech was cut off), the guide still moves on by itself.
    func moveOnIfStuck(from step: Int) {
        Task {
            try? await Task.sleep(for: .seconds(14))
            guard tourWaiting, tourStep == step else { return }
            if phase == .speaking { moveOnIfStuck(from: step) } else { nextTourStep() }          // a long answer is let finish
        }
    }
}
