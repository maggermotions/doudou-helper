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

    func changeCity(_ question: WeatherQuestion, add: Bool, visit thisVisit: Int) async {
        if !add {
            let name = question.place.simplified.lowercased(), english = question.placeEn
            let before = store.cities.count
            store.cities.removeAll { $0.name.simplified.lowercased() == name || (!english.isEmpty && $0.english == english) || $0.english.lowercased().hasPrefix(name) }
            if store.cities.count == before { tell("你冇加過呢個城市。", "你沒有加過這個城市。", en: "That city isn't on her list.") }
            return
        }
        await tellWeather(question, visit: thisVisit)
        guard visit == thisVisit, let weather, let lat = weather.lat, let lon = weather.lon else { return }
        if !store.cities.contains(where: { $0.english == weather.place }) {
            store.cities = Array((store.cities + [City(name: question.place, english: weather.place, lat: lat, lon: lon)]).suffix(6))
        }
        let added = spoken("加咗喇。", "加好了。")
        say = "加好了。" + say
        voice = added + voice
    }

    /// Fills in the temperatures under the weather at home, one city at a time.
    func lookUpCities(visit thisVisit: Int) {
        cityWeather = store.cities.map { CityWeather(city: $0) }
        guard !cityWeather.isEmpty else { return }
        Task {
            for city in store.cities {
                let question = WeatherQuestion(place: city.name, placeEn: city.english, lat: city.lat, lon: city.lon)
                let facts = try? await actions.weather(question)
                guard visit == thisVisit, let row = cityWeather.firstIndex(where: { $0.id == city.id }) else { return }
                guard let facts, let words = brain.weather(facts) else { continue }
                let card = WeatherCard(facts, icon: words.icon, hours: [])
                cityWeather[row].temp = card.now
                cityWeather[row].icon = card.icon
            }
        }
    }

    func openCity(_ city: City) {
        beginTurn()
        speaker.stop()
        pending = nil
        tapped = true
        heard = city.name.simplified
        phase = .thinking
        let thisVisit = visit
        Task {
            await tellWeather(WeatherQuestion(place: city.name, placeEn: city.english, lat: city.lat, lon: city.lon), visit: thisVisit)
            guard visit == thisVisit else { return }
            speak(voice) { AudioSession.release() }
        }
    }

    func removeCity(_ city: City) {
        store.cities.removeAll { $0.id == city.id }
        cityWeather.removeAll { $0.id == city.id }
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
        if question.place.isEmpty && question.day == 0 { lookUpCities(visit: thisVisit) }
    }
}
