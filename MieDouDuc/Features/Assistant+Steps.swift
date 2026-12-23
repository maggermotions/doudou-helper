import HealthKit
import SwiftUI

/// Her steps, read from the Health app. Read only, and they never leave the phone.
struct StepsCard {
    let days: [(date: Date, steps: Int)]      // the last 7 days, oldest first; the last one is today
    let asked: Int                             // 0 today, 1 yesterday, -1 the week
    var average = 0                            // a usual day: the 30 days before today
    var meters: [Double] = []                  // walking distance, the same 7 days
    var today: Int { days.last?.steps ?? 0 }
    var yesterday: Int { days.count > 1 ? days[days.count - 2].steps : 0 }
    var week: Int { days.reduce(0) { $0 + $1.steps } }
}

extension Assistant {
    static let health = HKHealthStore()

    /// "我今日行咗幾多步" and friends. day: 0 today, 1 yesterday, -1 this week.
    func tellSteps(day: Int, visit thisVisit: Int) async {
        guard HKHealthStore.isHealthDataAvailable(), let kind = HKQuantityType.quantityType(forIdentifier: .stepCount) else {
            tell("呢部電話睇唔到步數。", "這部電話看不到步數。", en: "This phone can't show steps.")
            return
        }
        do {
            var read: Set<HKObjectType> = [kind]
            if let walk = HKQuantityType.quantityType(forIdentifier: .distanceWalkingRunning) { read.insert(walk) }
            try await Self.health.requestAuthorization(toShare: [], read: read)          // iPhone asks once; after that it says nothing
        } catch {
            tell("我睇唔到你嘅步數。", "我看不到你的步數。", en: "Couldn't read her steps.")
            return
        }
        let clock = Calendar.current
        let start = clock.date(byAdding: .day, value: -36, to: clock.startOfDay(for: Date())) ?? Date()          // 30 days before the 7 on the card, and those 7
        let steps = await Self.daily(kind, from: start, unit: .count())
        var meters: [(Date, Int)] = []
        if let walk = HKQuantityType.quantityType(forIdentifier: .distanceWalkingRunning) { meters = await Self.daily(walk, from: start, unit: .meter()) }
        let week = Array(steps.suffix(7))
        let before = steps.dropLast().suffix(30).map(\.1).filter { $0 > 0 }          // days the phone wasn't with her don't count
        let average = before.isEmpty ? 0 : before.reduce(0, +) / before.count
        guard visit == thisVisit else { return }
        let card = StepsCard(days: week.map { (date: $0.0, steps: $0.1) }, asked: day, average: average,
                             meters: meters.suffix(7).map { Double($0.1) })
        // Health says nothing if she said no: zero steps all week is most likely that.
        if card.week == 0 {
            tell("我睇唔到你嘅步數。可以喺 Settings 嘅 Health 度,畀都都睇步數。", "我看不到你的步數。可以在 Settings 的 Health 裡，讓都都看步數。",
                 en: "No steps found. In Settings › Health, let DouDou read steps.")
            return
        }
        let number = { (n: Int) in n.formatted(.number) }
        switch day {
        case 1:
            tell("你尋日行咗 \(number(card.yesterday)) 步。", "你昨天走了 \(number(card.yesterday)) 步。", en: "Yesterday: \(number(card.yesterday)) steps.")
        case -1:
            tell("你呢個星期行咗 \(number(card.week)) 步,今日 \(number(card.today)) 步。", "你這個星期走了 \(number(card.week)) 步，今天 \(number(card.today)) 步。",
                 en: "This week: \(number(card.week)) steps. Today: \(number(card.today)).")
        default:
            // Compared with a usual day, said kindly: never a telling-off.
            let more = card.average > 0 && card.today > card.average * 11 / 10, less = card.average > 0 && card.today < card.average * 9 / 10
            tell("你今日行咗 \(number(card.today)) 步。" + (more ? "比平時多,好叻!" : less ? "比平時少啲,得閒出去行下。" : card.average > 0 ? "同平時差唔多。" : ""),
                 "你今天走了 \(number(card.today)) 步。" + (more ? "比平時多，好棒！" : less ? "比平時少一點，有空出去走走。" : card.average > 0 ? "跟平時差不多。" : ""),
                 en: "Today: \(number(card.today)) steps." + (more ? " More than usual, well done!" : less ? " A bit less than usual." : ""))
        }
        self.steps = card          // the card on screen; the local `steps` above is the raw Health list
    }
}

extension Assistant {
    /// One total for each day from `start` to today, oldest first.
    static func daily(_ kind: HKQuantityType, from start: Date, unit: HKUnit) async -> [(Date, Int)] {
        await withCheckedContinuation { done in
            let query = HKStatisticsCollectionQuery(quantityType: kind, quantitySamplePredicate: HKQuery.predicateForSamples(withStart: start, end: nil),
                                                    options: .cumulativeSum, anchorDate: start, intervalComponents: DateComponents(day: 1))
            query.initialResultsHandler = { _, results, _ in
                var list: [(Date, Int)] = []
                results?.enumerateStatistics(from: start, to: Date()) { stats, _ in
                    list.append((stats.startDate, Int(stats.sumQuantity()?.doubleValue(for: unit) ?? 0)))
                }
                done.resume(returning: list)
            }
            health.execute(query)
        }
    }
}

/// One day big (today at first), and a bar for each of the last 7 days: press a bar to see that day.
struct StepsView: View {
    let card: StepsCard
    @State private var picked: Int? = nil       // which day she pressed; nil: the day she asked about

    private var shown: Int {
        if let picked { return picked }
        return card.asked == 1 ? max(0, card.days.count - 2) : card.days.count - 1
    }

    private func label(_ i: Int) -> String {
        let n = card.days.count
        if i == n - 1 { return "今天" }
        if i == n - 2 { return "昨天" }
        return WeekName.date(card.days[i].date)
    }

    var body: some View {
        let most = max(1, card.days.map(\.steps).max() ?? 1)
        VStack(alignment: .leading, spacing: D.Space.gap) {
            HStack(alignment: .firstTextBaseline, spacing: D.Space.inline) {
                Image(systemName: "figure.walk").sized(D.Icon.large).foregroundStyle(Color.jade)
                Text((card.days.indices.contains(shown) ? card.days[shown].steps : 0).formatted(.number)).sized(D.Text.title, .heavy)
                    .contentTransition(.numericText())
                Text("步").sized(D.Text.body, .semibold)
                Spacer()
                Text(card.days.indices.contains(shown) ? label(shown) : "").sized(D.Text.note, .semibold).foregroundStyle(D.quietInk)
            }
            // How this day compares with a usual day, and how far she walked.
            if card.days.indices.contains(shown) {
                let n = card.days[shown].steps, avg = card.average
                HStack(spacing: D.Space.inset) {
                    if avg > 0 {
                        let diff = n - avg
                        Label(diff >= 0 ? "比平时多 \(diff.formatted(.number)) 步" : "比平时少 \((-diff).formatted(.number)) 步",
                              systemImage: diff >= 0 ? "arrow.up.right" : "arrow.down.right")
                            .sized(D.Text.note, .semibold)
                            .foregroundStyle(diff >= 0 ? Color.jade : D.quietInk)
                    }
                    Spacer(minLength: 0)
                    if card.meters.indices.contains(shown), card.meters[shown] > 50 {
                        Text(Measurement(value: card.meters[shown], unit: UnitLength.meters).formatted(.measurement(width: .abbreviated, usage: .road, numberFormatStyle: .number.precision(.fractionLength(1)))))
                            .sized(D.Text.body).foregroundStyle(D.quietInk)
                    }
                }
                if avg > 0 { Text("平时一天走 \(avg.formatted(.number)) 步（30 天平均）").sized(D.Text.small).foregroundStyle(D.quietInk) }
            }
            HStack(alignment: .bottom, spacing: D.Space.inline) {
                ForEach(Array(card.days.enumerated()), id: \.offset) { i, day in
                    let on = i == shown
                    Button { withAnimation(.easeInOut(duration: 0.2)) { picked = i } } label: {
                        VStack(spacing: D.Space.inline) {
                            RoundedRectangle(cornerRadius: 4)
                                .fill(on ? Color.jade : Color.jade.opacity(0.3))
                                .frame(height: max(4, 70 * CGFloat(day.steps) / CGFloat(most)))
                            Text(WeekName.short[(Calendar.current.component(.weekday, from: day.date) - 1) % 7]).sized(D.Text.small, on ? .semibold : .regular)
                                .foregroundStyle(on ? Color.ink : D.quietInk)
                        }
                        .frame(maxWidth: .infinity, minHeight: 92, alignment: .bottom)
                        .contentShape(Rectangle())          // the whole column, not just the bar, can be pressed
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(label(i) + "，" + day.steps.formatted(.number) + " 步")
                    .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
        }
        .padding(D.Space.inset)
        .card()
    }
}
