import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    /// The weather card: the same place in Apple's Weather app.
    func openWeatherApp() {
        guard let weather else { return }
        beginTurn()
        speaker.stop()
        phase = .idle
        AudioSession.release()
        Task {
            if let link = weather.app, await UIApplication.shared.open(link) { return }
            await openApp(URL(string: "weather://")!)      // at least open the app
        }
    }

    func tellTime(_ place: String, visit thisVisit: Int) async {
        let found = await actions.timeZone(of: place)
        guard visit == thisVisit else { return }
        guard let found, let words = brain.time([
            "place": place, "placeEn": found.name, "zone": found.zone.identifier,
            "now": Date().timeIntervalSince1970 * 1000, "mandarin": store.mandarin
        ]) else {
            tell("我搵唔到嗰度。講個大啲嘅城市。", "我找不到那裡。請說一個大一點的城市。", en: "Couldn't find \(place). Try a bigger city.")
            pose = "GoatSorry"
            return
        }
        show(words.show, en: words.en)
        voice = words.say
    }

    func tellWeather(_ question: WeatherQuestion, visit thisVisit: Int) async {
        let facts = try? await actions.weather(question)
        guard visit == thisVisit else { return }
        guard let facts, let words = brain.weather(facts) else {
            tell(question.place.isEmpty ? "我而家攞唔到天氣嘅資料。請你等陣再試。" : "我而家攞唔到嗰度嘅天氣。請你等陣再試，或者講個大啲嘅城市。", question.place.isEmpty ? "我現在查不到天氣的資料。請晚一點再試。" : "我現在查不到那裡的天氣。請晚一點再試，或者說一個大一點的城市。", en: "No weather found for \(question.placeEn.isEmpty ? question.place : question.placeEn). Check the internet, or name a bigger city.")
            pose = "GoatSorry"
            return
        }
        show(words.show, en: words.en, buttons: words.buttons)
        var card = WeatherCard(facts, icon: words.icon, hours: words.hours)
        card.falling = words.falling
        weather = card
        if UIImage(named: words.pose) != nil { pose = words.pose }      // just his face until that picture is in the app
        voice = words.say
    }
}
