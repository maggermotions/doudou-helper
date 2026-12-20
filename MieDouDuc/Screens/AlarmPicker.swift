import SwiftUI

/// Wheels for the time of an alarm, once or every day, and one big button. The line above it says when it will ring.
struct AlarmPicker: View {
    let asked: String          // what she said: "每日提我…" starts on every day, "聽朝" means tomorrow
    let english: Bool
    var start: SavedAlarm? = nil   // changing this alarm: the wheels start at its time and days
    let words: (SavedAlarm) -> String
    let save: (SavedAlarm) -> Void
    @State private var late = false        // after noon
    @State private var hour = 7
    @State private var minute = 0
    @State private var days = Set<Int>()   // 0 = Sunday; none: rings once
    @State private var onceDay = Date()    // for the one that rings once: which day
    @State private var name = ""           // what it is for, such as 起床
    @State private var calendar = false    // the big calendar under the day row is open

    private static let weekOrder = [0, 1, 2, 3, 4, 5, 6]          // Sunday first, like the Clock and Calendar on her US iPhone
    private static let dayNames = WeekName.short
    private static let quick: [(String, String, Set<Int>)] = [
        ("一次", "Once", []), ("每天", "Every day", [0, 1, 2, 3, 4, 5, 6]), ("周一至五", "Mon–Fri", [1, 2, 3, 4, 5]), ("周末", "Sat & Sun", [0, 6])
    ]

    private var alarm: SavedAlarm {
        let clock = Calendar.current, h = hour % 12 + (late ? 12 : 0)
        var new = SavedAlarm()
        new.label = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if days.isEmpty {
            var date = clock.date(bySettingHour: h, minute: minute, second: 0, of: onceDay) ?? onceDay
            if date <= Date() { date = clock.date(byAdding: .day, value: 1, to: date) ?? date }
            new.at = date
        } else {
            new.hour = h
            new.minute = minute
            new.weekdays = days.sorted()
        }
        return new
    }

    var body: some View {
        VStack(spacing: D.Space.gap) {
            HStack(spacing: 0) {
                Picker("几点", selection: $hour) { ForEach(1...12, id: \.self) { Text("\($0)").font(.system(size: 28, weight: .bold)).tag($0) } }
                    .modifier(Wheel())
                Text(":").sized(28, .bold)
                Picker("几分", selection: $minute) { ForEach(0..<60, id: \.self) { Text(String(format: "%02d", $0)).font(.system(size: 28, weight: .bold)).tag($0) } }
                    .modifier(Wheel())
                Picker("AM or PM", selection: $late) {
                    Text("AM").font(.system(size: 24, weight: .bold)).tag(false)
                    Text("PM").font(.system(size: 24, weight: .bold)).tag(true)
                }
                .modifier(Wheel())
            }
            VStack(alignment: .leading, spacing: D.Space.gap) {
                HStack(spacing: D.Space.gap) { ForEach(Self.quick, id: \.0) { quick in choice(quick.0, quick.1, on: days == quick.2) { withAnimation(.easeInOut(duration: 0.2)) { days = quick.2 } } } }
                if days.isEmpty {
                    once
                } else {
                    // Letter circles, Sunday first, like Apple's Clock: only once it repeats.
                    HStack(spacing: D.Space.inline) {
                        ForEach(Self.weekOrder, id: \.self) { day in letter(day) }
                    }
                    .transition(.opacity)
                }
            }
            TextField("名字，例如：起床（可以不写）", text: $name)
                .sized(20, .semibold)
                .submitLabel(.done)
                .padding(.horizontal, D.Space.edge)
                .frame(minHeight: D.Tap.min)
                .background(Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.chip))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(Color.line, lineWidth: 1.5))
            Text(words(alarm) + " 响").sized(20, .bold).lineLimit(2).minimumScaleFactor(0.8).multilineTextAlignment(.center)
            Button { save(alarm) } label: {
                VStack(spacing: 0) {
                    Text(start == nil ? "设闹钟" : "改闹钟").sized(20, .heavy)
                    if english { Text(start == nil ? "Set alarm" : "Change alarm").sized(15) }
                }
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                .background(Color.jade, in: RoundedRectangle(cornerRadius: D.Radius.box))
                .contentShape(Rectangle())
            }
            .buttonStyle(SoftPress())
        }
        .padding(D.Space.inset)
        .card()
        .onAppear {
            if let old = start {
                let clock = Calendar.current, h = old.at.map { clock.component(.hour, from: $0) } ?? old.hour
                hour = h % 12 == 0 ? 12 : h % 12
                minute = old.at.map { clock.component(.minute, from: $0) } ?? old.minute
                late = h >= 12
                days = Set(old.weekdays)
                onceDay = old.at ?? Date()
                name = old.label
                return
            }
            if asked.range(of: "每日|每天|日日|每朝|每晚|every ?day|daily", options: [.regularExpression, .caseInsensitive]) != nil { days = [0, 1, 2, 3, 4, 5, 6] }
            if asked.range(of: "聽|听|明|tomorrow", options: [.regularExpression, .caseInsensitive]) != nil { onceDay = Calendar.current.date(byAdding: .day, value: 1, to: Date()) ?? Date() }
            late = asked.range(of: "晚|夜|下晝|下午|evening|night|afternoon", options: [.regularExpression, .caseInsensitive]) != nil
        }
    }

    /// For an alarm that rings once: today, tomorrow, or another day.
    private var once: some View {
        let clock = Calendar.current
        let rings = alarm.at ?? onceDay          // the day it will really ring: today's time already gone means tomorrow
        // One row: today, tomorrow, or another day from the calendar.
        let other = !clock.isDateInToday(rings) && !clock.isDateInTomorrow(rings)
        return VStack(spacing: D.Space.gap) {
            HStack(spacing: D.Space.gap) {
                choice("今天", "Today", on: clock.isDateInToday(rings)) { onceDay = Date(); calendar = false }
                choice("明天", "Tomorrow", on: clock.isDateInTomorrow(rings)) { onceDay = clock.date(byAdding: .day, value: 1, to: Date()) ?? Date(); calendar = false }
                // Our own 44-pt button: the iPhone's small date box is too small to press.
                choice(other ? "\(clock.component(.month, from: onceDay))月\(clock.component(.day, from: onceDay))日" : "其他日子", "Other day", on: other || calendar) { withAnimation { calendar.toggle() } }
            }
            if calendar {
                DatePicker("其他日子", selection: $onceDay, in: clock.startOfDay(for: Date())..., displayedComponents: .date)
                    .datePickerStyle(.graphical)
                    .labelsHidden()
                    .tint(Color.ring)
                    .environment(\.locale, Locale(identifier: "zh-Hans"))
                    .onChange(of: onceDay) { withAnimation { calendar = false } }          // a day picked: the calendar folds away
            }
        }
    }

    private struct Wheel: ViewModifier {
        func body(content: Content) -> some View {
            content.pickerStyle(.wheel).labelsHidden().frame(maxWidth: .infinity).frame(height: 120).clipped()
        }
    }

    private static let letters = ["S", "M", "T", "W", "T", "F", "S"]
    private static let fullNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

    /// One day: a 38-pt circle in a 44-pt tap area.
    private func letter(_ day: Int) -> some View {
        let on = days.contains(day)
        return Button { if on { days.remove(day) } else { days.insert(day) } } label: {
            Text(Self.letters[day]).sized(17, .bold)
                .foregroundStyle(on ? Color.white : D.quietInk)
                .frame(width: 38, height: 38)
                .background(on ? Color.jade : Color.parchment, in: Circle())
                .overlay(Circle().strokeBorder(on ? Color.clear : Color.line, lineWidth: 1.5))
                .frame(maxWidth: .infinity, minHeight: D.Tap.min)
                .contentShape(Rectangle())
        }
        .buttonStyle(SoftPress())
        .accessibilityLabel(Self.fullNames[day])
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    private func choice(_ words: String, _ meaning: String, on: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 0) {
                HStack(spacing: D.Space.inline) {
                    if on { Image(systemName: "checkmark").sized(15, .bold) }
                    Text(words).sized(17, .bold).lineLimit(1).minimumScaleFactor(0.7)
                }
                if english && !meaning.isEmpty { Text(meaning).sized(15).lineLimit(1).minimumScaleFactor(0.7) }
            }
            .foregroundStyle(on ? Color.white : Color.ink)
            .frame(maxWidth: .infinity, minHeight: D.Tap.min)
            .background(on ? Color.jade : Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.chip))
            .contentShape(Rectangle())
        }
        .buttonStyle(SoftPress())
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}
