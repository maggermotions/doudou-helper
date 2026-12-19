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
    /// Kept on the phone, whatever the setting: health, medicine, money, passwords and long numbers.
    static func isPrivate(_ words: String) -> Bool {
        let secret = "藥|药|痛|病|癌|血|唔舒服|不舒服|發燒|发烧|醫|医|懷孕|怀孕|密碼|密码|信用卡|銀行|银行|戶口|账户|帳戶|社安|過錢|转账|轉賬|\\d{5,}|password|\\bpin\\b|social security|credit card|bank|account|medicine|\\bmeds?\\b|pills?|pain|hurt|sick|doctor|blood|cancer|pregnan|depress"
        return words.range(of: secret, options: [.regularExpression, .caseInsensitive]) != nil
    }

    /// The same request in plain wording, from Google's free AI through the family's own server. Nil when it doesn't know.
    func understand(_ heard: [String], recent: [String] = []) async throws -> String? {
        let words = heard.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty }
        guard !words.isEmpty, !words.contains(where: Actions.isPrivate) else { return nil }
        var address = store.busServer.trimmingCharacters(in: .whitespaces)
        if !address.lowercased().hasPrefix("http") { address = "https://" + address }
        guard var link = URLComponents(string: address) else { throw ActionProblem.notFound }
        link.path = "/think"
        link.query = nil
        guard let url = link.url else { throw ActionProblem.notFound }
        var ask = WorkerConfig.request(url, timeout: 9)
        ask.httpMethod = "POST"
        ask.setValue("application/json", forHTTPHeaderField: "Content-Type")
        var body: [String: Any] = ["heard": words]
        if !recent.isEmpty { body["recent"] = recent }
        ask.httpBody = try JSONSerialization.data(withJSONObject: body)
        let (data, _) = try await URLSession.shared.data(for: ask)
        let root = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:]
        if let reason = root["error"] as? String { throw ActionProblem.server(reason) }
        guard let say = root["say"] as? String else { throw ActionProblem.server("The server has no smarter understanding yet. Paste the newest bus-times.js into Cloudflare and deploy it.") }
        return say.isEmpty ? nil : say
    }
}
