import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    /// Somebody to call. He remembers who "mom" is. The iPhone still asks before it dials.
    func pickPhone(for who: String) {
        phase = .idle
        AudioSession.release()
        actions.chooseContact { name, _, phone in
            guard !phone.isEmpty else {
                self.beginTurn()
                self.tell(name + "冇電話號碼。", (name + "沒有電話號碼。").simplified, en: "That card has no phone number.")
                self.speak(self.voice) { AudioSession.release() }
                return
            }
            self.store.keepPhone(who, phone)
            self.pending = ["kind": "who", "then": "call", "people": [["names": [name], "phone": phone, "address": phone] as [String: Any]]]
            self.pendingSince = Date()
            self.run("第一個", shown: name)
        }
    }

    /// Who he can call: what the family filled in first, then Contacts.
    var knownPhones: [[String: Any]] {
        let own = store.places.compactMap { place -> [String: Any]? in
            guard let phone = place.phone, !place.name.isEmpty, !phone.isEmpty else { return nil }
            return ["names": [place.name], "phone": phone, "note": phone]
        }
        return own + actions.phones
    }

    /// A call or FaceTime to somebody in her phone book goes on the row of recent people. Numbers that are not in it (911) do not.
    func noteCall(_ url: URL) {
        guard ["tel", "facetime"].contains(url.scheme ?? "") else { return }
        let digits = url.absoluteString.replacingOccurrences(of: "^[a-z]+:(//)?", with: "", options: .regularExpression).filter(\.isNumber)
        guard !digits.isEmpty else { return }
        for person in knownPhones {
            if let phone = person["phone"] as? String, phone.filter(\.isNumber) == digits, let name = (person["names"] as? [String])?.first {
                store.keepCalled(name, phone)
                return
            }
        }
    }

    /// The iPhone's own list. `who` is what she calls the person, so he knows next time.
    func pickContact(for who: String, mode: String?) {
        phase = .idle
        AudioSession.release()
        actions.chooseContact { name, address, _ in
            guard !address.isEmpty else {
                self.beginTurn()
                self.pending = ["kind": "address", "who": who.isEmpty ? name : who]
                self.pendingSince = Date()
                self.tell(name + "喺電話簿冇地址。講或者打個地址俾我，我會記住。", (name + "在電話簿裡沒有地址。把地址告訴我，或者打字，我會記住。").simplified, en: "That card has no address. Say or type it and he keeps it.")
                self.speak(self.voice) { self.listen(answering: true) }
                return
            }
            if !who.isEmpty { self.store.keepPlace(who, address) }
            var next: [String: Any] = ["kind": "who", "then": "go", "people": [["names": [name], "address": address] as [String: Any]]]
            if let mode { next["mode"] = mode }
            self.pending = next
            self.pendingSince = Date()
            self.run("第一個", shown: name)
        }
    }

    /// What the family filled in first, then Contacts. The ones she went to lately come before the rest.
    var knownPeople: [[String: Any]] {
        let own = store.places.filter { !$0.name.isEmpty && !$0.address.isEmpty }.map { ["names": [$0.name], "address": $0.address] as [String: Any] }
        let lately = store.recents.map { $0.title }.joined(separator: "\n")
        func visited(_ person: [String: Any]) -> Bool {
            guard let name = (person["names"] as? [String])?.first else { return false }
            return lately.localizedCaseInsensitiveContains(name)
        }
        return own + actions.people.filter { visited($0) } + actions.people.filter { !visited($0) }
    }
}
