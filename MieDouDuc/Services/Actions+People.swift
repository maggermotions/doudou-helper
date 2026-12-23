import AVFoundation
import ActivityKit
import AlarmKit
import Contacts
import ContactsUI
import CoreLocation
import EventKit
import MapKit
import Speech
import SwiftUI
import UIKit
import UserNotifications
import Vision

extension Actions {
    /// Reads them again after a minute, or at once when asked.
    func readPeople(now: Bool = false) async {
        guard await answer(for: .contacts) == .yes, now || Date().timeIntervalSince(peopleRead) > 60 else { return }
        peopleRead = Date()
        let found = await Task.detached { Actions.findPeople() }.value
        people = found.people
        faces = found.faces
        withoutAddress = found.withoutAddress
        phones = found.phones
    }

    /// What Family settings says about Contacts.
    func contactsNote() async -> String {
        switch CNContactStore.authorizationStatus(for: .contacts) {
        case .notDetermined: return "He hasn't asked to see Contacts yet."
        case .authorized, .limited: break
        default: return "✗ He may not see Contacts. Turn it on in iPhone Settings > Apps > this app > Contacts."
        }
        await readPeople(now: true)
        let some = CNContactStore.authorizationStatus(for: .contacts) == .limited
        let total = people.count + withoutAddress.count
        let names = people.prefix(8).compactMap { ($0["names"] as? [String])?.first }.joined(separator: ", ")
        var note = "He sees \(total) contacts. \(phones.count) have a phone number. \(people.count) have an address" + (names.isEmpty ? "." : ": " + names + (people.count > 8 ? " and more." : "."))
        if some { note += " ⚠️ You gave him only some contacts. For all of them, choose Full Access in iPhone Settings > Apps > this app > Contacts." }
        return note
    }

    /// The iPhone's own Contacts list. It works even when he may not see Contacts himself: he only gets the one she picks.
    func chooseContact(_ chosen: @escaping @MainActor (_ name: String, _ address: String, _ phone: String) -> Void) {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        guard var top = scenes.flatMap({ $0.windows }).first(where: { $0.isKeyWindow })?.rootViewController else { return }
        while let next = top.presentedViewController { top = next }
        chooser.chosen = chosen
        let list = CNContactPickerViewController()
        list.delegate = chooser
        top.present(list, animated: true)
    }

    /// The iPhone's own New Contact screen. She fills in the rest and presses Done; he never saves anything himself.
    func addContact(name: String, phone: String) {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        guard var top = scenes.flatMap({ $0.windows }).first(where: { $0.isKeyWindow })?.rootViewController else { return }
        while let next = top.presentedViewController { top = next }
        let card = CNMutableContact()
        let parts = name.split(separator: " ", maxSplits: 1).map(String.init)
        if let first = parts.first, first.range(of: "\\p{Han}", options: .regularExpression) == nil, parts.count == 2 {
            card.givenName = first
            card.familyName = parts[1]
        } else {
            card.givenName = name
        }
        if !phone.isEmpty { card.phoneNumbers = [CNLabeledValue(label: CNLabelPhoneNumberMobile, value: CNPhoneNumber(stringValue: phone))] }
        let screen = CNContactViewController(forNewContact: card)
        screen.delegate = newContactCloser
        let nav = UINavigationController(rootViewController: screen)
        top.present(nav, animated: true)
    }

    struct FoundPeople: @unchecked Sendable {
        let people: [[String: Any]]
        let faces: [String: Data]
        let withoutAddress: [[String]]
        let phones: [[String: Any]]
    }

    nonisolated static func findPeople() -> FoundPeople {
        let wanted: [CNKeyDescriptor] = [CNContactGivenNameKey as CNKeyDescriptor, CNContactFamilyNameKey as CNKeyDescriptor, CNContactNicknameKey as CNKeyDescriptor, CNContactOrganizationNameKey as CNKeyDescriptor, CNContactPostalAddressesKey as CNKeyDescriptor, CNContactThumbnailImageDataKey as CNKeyDescriptor, CNContactPhoneNumbersKey as CNKeyDescriptor, CNContactFormatter.descriptorForRequiredKeys(for: .fullName)]
        var found: [[String: Any]] = []
        var faces: [String: Data] = [:]
        var bare: [[String]] = []
        var phones: [[String: Any]] = []
        try? CNContactStore().enumerateContacts(with: CNContactFetchRequest(keysToFetch: wanted)) { contact, stop in
            let address = oneLine(contact)
            var names: [String] = []
            let full = CNContactFormatter.string(from: contact, style: .fullName) ?? ""
            for name in [full, contact.nickname, contact.givenName, contact.givenName + " " + contact.familyName, contact.organizationName] {
                let tidy = name.trimmingCharacters(in: .whitespaces)
                if !tidy.isEmpty && !names.contains(tidy) { names.append(tidy) }
            }
            let best = bestPhone(contact)
            if let first = names.first, !best.number.isEmpty, phones.count < 2000 {
                phones.append(["names": names, "phone": best.number, "note": best.label])
                if faces.count < 300, let picture = contact.thumbnailImageData { faces[first] = picture }
            }
            if address.isEmpty {
                if !names.isEmpty && bare.count < 2000 { bare.append(names) }
            } else if let first = names.first {
                found.append(["names": names, "address": address])
                if let picture = contact.thumbnailImageData { faces[first] = picture }
            }
            if found.count >= 1000 { stop.pointee = true }
        }
        return FoundPeople(people: found, faces: faces, withoutAddress: bare, phones: phones)
    }

    /// Does the sentence name somebody in her Contacts? English names only as whole words: "Al" is not in "also".
    func namesSomeone(_ sentence: String) -> Bool {
        let all = peopleNames + withoutAddress.flatMap { $0.prefix(3) }
        let words = Set(sentence.lowercased().components(separatedBy: CharacterSet.alphanumerics.inverted))
        return all.contains { name in
            let low = name.lowercased()
            if low.count < 2 { return false }
            if !low.contains(" ") && low.isEnglish { return words.contains(low) }
            return sentence.localizedCaseInsensitiveContains(name)
        }
    }

    /// The same sentences with her contacts' names swapped for "Person A", "Person B"… and the names to put back.
    func masking(_ sentences: [String]) -> (words: [String], names: [String: String]) {
        var words = sentences, names: [String: String] = [:]
        let all = (peopleNames + withoutAddress.flatMap { $0.prefix(3) }).filter { $0.count >= 2 }.sorted { $0.count > $1.count }
        for name in all {
            // English names only as whole words: "Al" is not in "also".
            let pattern = name.isEnglish ? "\\b" + NSRegularExpression.escapedPattern(for: name) + "\\b" : NSRegularExpression.escapedPattern(for: name)
            guard words.contains(where: { $0.range(of: pattern, options: [.regularExpression, .caseInsensitive]) != nil }) else { continue }
            let stand = "Person " + String(Character(UnicodeScalar(UInt8(65 + min(names.count, 25)))))
            names[stand] = name
            words = words.map { $0.replacingOccurrences(of: pattern, with: stand, options: [.regularExpression, .caseInsensitive]) }
        }
        return (words, names)
    }

    /// The names alone, so he hears them right.
    var peopleNames: [String] { people.flatMap { $0["names"] as? [String] ?? [] } }
}

/// Her address on one line: home first. Empty when the card has none.
func oneLine(_ contact: CNContact) -> String {
    guard let place = contact.postalAddresses.first(where: { $0.label == CNLabelHome }) ?? contact.postalAddresses.first else { return "" }
    let lines = CNPostalAddressFormatter.string(from: place.value, style: .mailingAddress).split(separator: "\n")
    return lines.map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }.joined(separator: ", ")
}

/// Her mobile number if there is one, otherwise the first.
func bestPhone(_ contact: CNContact) -> (number: String, label: String) {
    let mobile = [CNLabelPhoneNumberMobile, CNLabelPhoneNumberiPhone]
    guard let best = contact.phoneNumbers.first(where: { mobile.contains($0.label ?? "") }) ?? contact.phoneNumbers.first else { return ("", "") }
    return (best.value.stringValue, best.value.stringValue)
}

/// Hears which person she picked in the iPhone's Contacts list.
final class ContactChooser: NSObject, CNContactPickerDelegate {
    var chosen: (@MainActor (String, String, String) -> Void)?

    func contactPicker(_ picker: CNContactPickerViewController, didSelect contact: CNContact) {
        let full = CNContactFormatter.string(from: contact, style: .fullName) ?? ""
        let name = full.isEmpty ? contact.organizationName : full
        let address = oneLine(contact)
        let phone = bestPhone(contact).number
        let tell = chosen
        Task { @MainActor in
            try? await Task.sleep(for: .seconds(0.4))        // let the list close first
            tell?(name, address, phone)
        }
    }
}

/// Closes the New Contact screen after Done or Cancel.
final class NewContactCloser: NSObject, CNContactViewControllerDelegate {
    func contactViewController(_ viewController: CNContactViewController, didCompleteWith contact: CNContact?) {
        viewController.presentingViewController?.dismiss(animated: true)
    }
}
