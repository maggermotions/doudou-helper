import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

extension HomeView {
    func whiteCard<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        VStack(spacing: 0) { content() }
            .card()
    }

    var subwayCard: some View {
        whiteCard {
            ForEach(assistant.subway) { alert in
                HStack(alignment: .top, spacing: D.Space.inset) {
                    Text(alert.line).sized(D.Text.body, .semibold).foregroundStyle(.white).frame(width: 46, height: 46).background(lineColor(alert.line), in: Circle())
                    VStack(alignment: .leading, spacing: D.Space.inline) {
                        Text(alert.kind).sized(D.Text.body, .semibold)
                        Text(alert.chinese.isEmpty ? alert.english : alert.chinese).sized(D.Text.body)
                        if !alert.chinese.isEmpty { english(alert.english) }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(D.Space.edge)
                if alert.id != assistant.subway.last?.id { Rectangle().fill(Color.divider).frame(height: 1) }
            }
        }
    }

    /// The colors on the subway signs, a little darker where white letters need it.
    func lineColor(_ line: String) -> Color {
        switch line {
        case "1", "2", "3": return Color(red: 0.80, green: 0.15, blue: 0.16)
        case "4", "5", "6": return Color(red: 0.00, green: 0.48, blue: 0.20)
        case "7": return Color(red: 0.62, green: 0.18, blue: 0.60)
        case "A", "C", "E": return Color(red: 0.00, green: 0.22, blue: 0.65)
        case "B", "D", "F", "M": return Color(red: 0.75, green: 0.32, blue: 0.02)
        case "N", "Q", "R", "W": return Color(red: 0.55, green: 0.42, blue: 0.00)
        case "G": return Color(red: 0.24, green: 0.48, blue: 0.16)
        case "J", "Z": return Color(red: 0.50, green: 0.32, blue: 0.14)
        default: return Color(red: 0.36, green: 0.37, blue: 0.39)
        }
    }

    var shoppingCard: some View {
        VStack(spacing: D.Space.inset) {
            whiteCard {
                ForEach(assistant.shopping) { item in
                    Button { assistant.toggleShopping(item) } label: {
                        HStack(spacing: D.Space.inset) {
                            Image(systemName: item.buy ? "checkmark.circle.fill" : "circle").sized(D.Icon.large).foregroundStyle(Color.jade)
                            Text(item.name).sized(D.Text.body, .semibold).strikethrough(!item.buy).opacity(item.buy ? 1 : 0.7)
                            Spacer(minLength: 0)
                            if !item.buy { Text("家里有").sized(D.Text.body) }
                        }
                        .padding(.horizontal, D.Space.edge)
                        .frame(minHeight: D.Tap.button)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    if item.id != assistant.shopping.last?.id { Rectangle().fill(Color.divider).frame(height: 1) }
                }
            }
            smallButton("加入清单", "Save to the list", .main) { assistant.saveShopping() }
        }
    }

    var cityCard: some View {
        whiteCard {
            ForEach(assistant.cityWeather) { row in
                HStack(spacing: D.Space.inline) {
                    Button { assistant.openCity(row.city) } label: {
                        HStack(spacing: D.Space.gap) {
                            Image(systemName: row.icon).sized(D.Icon.regular).foregroundStyle(Color.jade).frame(width: 36)
                            VStack(alignment: .leading, spacing: 0) {
                                Text(row.city.name.simplified).sized(D.Text.body, .semibold).lineLimit(1).minimumScaleFactor(0.7)
                                Text(row.city.english).sized(D.Text.small).foregroundStyle(D.quietInk).lineLimit(1)
                            }
                            Spacer(minLength: 4)
                            Text(row.temp).sized(D.Text.body, .semibold)
                        }
                        .frame(minHeight: D.Tap.button)
                        .contentShape(Rectangle())
                    }
                    Button { assistant.removeCity(row.city) } label: {
                        Image(systemName: "xmark").sized(D.Text.body, .semibold).foregroundStyle(D.quietInk).frame(width: 44, height: 60).contentShape(Rectangle())
                    }
                    .accessibilityLabel("不看" + row.city.name.simplified)
                }
                .buttonStyle(.plain)
                .padding(.leading, D.Space.edge)
                if row.id != assistant.cityWeather.last?.id { Rectangle().fill(Color.divider).frame(height: 1) }
            }
        }
    }

    /// The recipes she kept, newest first.
    var recipeCard: some View {
        whiteCard {
            ForEach(store.recipes) { recipe in
                if removingRecipe == recipe.url { removeRecipeRow(recipe) } else { recipeRow(recipe) }
                if recipe.id != store.recipes.last?.id { Rectangle().fill(Color.divider).frame(height: 1) }
            }
        }
    }

    private func recipeRow(_ recipe: Recent) -> some View {
        HStack(spacing: D.Space.inline) {
            Button { assistant.openRecipe(recipe) } label: {
                HStack(spacing: D.Space.inset) {
                    Image(systemName: recipe.url.contains("youtube.") ? "play.rectangle.fill" : "book.fill").sized(D.Icon.regular).foregroundStyle(Color.jade).frame(width: 36)
                    Text(recipe.title.simplified).sized(D.Text.body, .semibold).lineLimit(2).multilineTextAlignment(.leading)
                    Spacer(minLength: 4)
                }
                .frame(minHeight: D.Tap.button)
                .contentShape(Rectangle())
            }
            Button { withAnimation { removingRecipe = recipe.url } } label: {
                Image(systemName: "xmark").sized(D.Text.body, .semibold).foregroundStyle(D.quietInk).frame(width: 44, height: 60).contentShape(Rectangle())
            }
            .accessibilityLabel("删除" + recipe.title.simplified)
        }
        .buttonStyle(.plain)
        .padding(.leading, D.Space.edge)
    }

    /// Pressing the ✕ asks first, right there in the row.
    private func removeRecipeRow(_ recipe: Recent) -> some View {
        AskToDelete(what: "「" + recipe.title.simplified + "」", english: store.showEnglish) {
            removingRecipe = nil
            withAnimation { store.recipes.removeAll { $0.url == recipe.url } }
        } keep: { withAnimation { removingRecipe = nil } }
        .padding(D.Space.inset)          // stays on the white card, like the alarm's question: warm paper means read-only
    }

    @ViewBuilder func photoWords(_ page: PhotoPage) -> some View {
        if page.kind == .label {
            labelPage(page)
        } else if page.tooMuch {
            DouDouButton(look: .other, title: "全部翻译", meaning: store.showEnglish ? "Translate everything" : nil) { assistant.translateAll() }
        } else {
            VStack(spacing: 0) {
                ForEach(page.items) { item in
                    if item.head { menuHeading(item) } else { photoRow(item, ordering: page.kind == .menu) }
                    if item.id != page.items.last?.id { Rectangle().fill(Color.divider).frame(height: 1) }
                }
            }
            .card()
        }
        if !page.tooMuch {
            VStack(alignment: .leading, spacing: D.Space.line) {
                Text("照片翻译可能有错。有医疗或过敏方面的问题，请找人确认。").sized(D.Text.small).foregroundStyle(D.quietInk)
                english("Photo translation can be wrong. For medical or allergy concerns, confirm with someone.")
            }
        }
    }

    /// A food or skin-care label: tabs only when there is both a nutrition panel and an ingredient list.
    @ViewBuilder func labelPage(_ page: PhotoPage) -> some View {
        let listed = !page.items.isEmpty || !page.contains.isEmpty || !page.mayContain.isEmpty
        if !page.nutrition.isEmpty && listed {
            let tab = Binding(get: { assistant.photo?.tab ?? 0 }, set: { assistant.photo?.tab = $0 })
            TabbedCard(tabs: [TabItem(name: "营养 Nutrition", icon: "chart.bar"), TabItem(name: "成分 Ingredients", icon: "list.bullet")], selectedIndex: tab) {
                if page.tab == 0 { nutritionRows(page) } else { ingredientRows(page) }
            }
        } else if !page.nutrition.isEmpty {
            ListCard { nutritionRows(page) }
        } else {
            ListCard { ingredientRows(page) }
        }
    }

    @ViewBuilder func nutritionRows(_ page: PhotoPage) -> some View {
        ForEach(page.nutrition) { row in
            let note = (row.flag || row.good) && row.english != "Trans fat" ? " · high" : ""
            let value = row.value.replacingOccurrences(of: "\n", with: "，")
            let spoken: String = row.zh + "，" + value
            let label: String = row.flag ? "注意，" + spoken : spoken
            let second: String = row.english + note
            ListRow(title: row.zh, subtitle: second, showDivider: row.id != page.nutrition.last?.id,
                    onTap: { assistant.readOut(spoken) }, spokenLabel: label) {
                HStack(spacing: D.Space.gap) {
                    if row.flag { IconDisc(glyph: .system("exclamationmark")) }          // beside the number, not the name
                    Text(row.value).sized(D.Text.body).multilineTextAlignment(.trailing).foregroundStyle(Color.ink)
                }
            }
        }
    }

    /// One list is cut at ten until she asks for the rest; two lists in one picture stay one long list. Allergy lines always show.
    @ViewBuilder func ingredientRows(_ page: PhotoPage) -> some View {
        let cut = page.lists < 2 && page.items.count > 10 && !page.showAll
        let shown = cut ? Array(page.items.prefix(10)) : page.items
        let allergies = allergyLines(page)
        ForEach(shown) { item in
            ingredientRow(item, open: page.open == item.id, last: !cut && allergies.isEmpty && item.id == shown.last?.id)
        }
        if cut {
            ListRow(title: "看全部成分", subtitle: "See all ingredients", showDivider: !allergies.isEmpty, onTap: { withAnimation { assistant.photo?.showAll = true } }) {
                downArrow(false)
            }
        }
        ForEach(allergies.indices, id: \.self) { i in
            ListRow(title: allergies[i].chinese, subtitle: allergies[i].english, showDivider: i < allergies.count - 1,
                    onTap: { assistant.readOut(allergies[i].chinese) })
        }
    }

    /// Allergy words are ordinary rows, exactly as the label gives them.
    func allergyLines(_ page: PhotoPage) -> [(chinese: String, english: String)] {
        var lines: [(chinese: String, english: String)] = []
        if !page.contains.isEmpty { lines.append(("含有：" + page.contains.joined(separator: "、"), "Contains: " + page.containsEnglish.joined(separator: ", "))) }
        if !page.mayContain.isEmpty { lines.append(("可能含有：" + page.mayContain.joined(separator: "、"), "May contain: " + page.mayContainEnglish.joined(separator: ", "))) }
        return lines
    }

    @ViewBuilder func ingredientRow(_ item: PhotoItem, open: Bool, last: Bool) -> some View {
        let title = item.zh.isEmpty ? item.en : item.zh
        VStack(spacing: 0) {
            ListRow(title: title, subtitle: title == item.en ? nil : item.en, showDivider: !open && !last, onTap: { withAnimation { assistant.tapIngredient(item) } },
                    spokenLabel: (item.watch.isEmpty ? "" : "注意，") + title) {
                HStack(spacing: D.Space.gap) {
                    if !item.watch.isEmpty { IconDisc(glyph: .system("exclamationmark")) }
                    if !item.about.isEmpty { downArrow(open) }
                }
            }
            if open {
                VStack(alignment: .leading, spacing: D.Space.line) {
                    Text(item.about).sized(D.Text.body).foregroundStyle(Color.ink)
                    Text(item.aboutEnglish).sized(D.Text.small).foregroundStyle(D.quietInk)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, D.Space.inset)
                .padding(.bottom, D.Space.inset)
                if !last { Rectangle().fill(Color.divider).frame(height: 1).padding(.horizontal, D.Space.inset) }          // one-off: the same 1 pt divider ListRow draws
            }
        }
    }

    /// Opens in place, so the arrow points down (up while open), not sideways.
    func downArrow(_ open: Bool) -> some View {
        Image(systemName: open ? "chevron.up" : "chevron.down").sized(D.Text.small, .semibold).foregroundStyle(Color.jade).accessibilityHidden(true)
    }

    func menuHeading(_ item: PhotoItem) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(item.zh.isEmpty ? item.en : item.zh).sized(D.Text.body, .semibold).foregroundStyle(Color.ink)
            Text(item.en).sized(D.Text.small).foregroundStyle(D.quietInk)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, D.Space.edge)
        .padding(.vertical, D.Space.gap)
        .background { Rectangle().fill(Color.parchment) }
    }

    /// Pressing the words reads them to her; pressing EN says them to the waiter.
    func photoRow(_ item: PhotoItem, ordering: Bool) -> some View {
        HStack(spacing: D.Space.gap) {
            Button { assistant.readAloud(item) } label: {
                VStack(alignment: .leading, spacing: D.Space.line) {
                    Text(item.zh.isEmpty ? item.en : item.zh).sized(D.Text.body, .semibold).multilineTextAlignment(.leading)
                    if !item.zh.isEmpty && item.zh != item.en { Text(item.en).sized(D.Text.body).foregroundStyle(D.quietInk).multilineTextAlignment(.leading) }
                    if !item.note.isEmpty { Text(item.note).sized(D.Text.body).multilineTextAlignment(.leading) }
                    if !item.price.isEmpty { Text(item.price).sized(D.Text.body).foregroundStyle(Color.ink) }          // values are ink, regular weight
                }
                .frame(maxWidth: .infinity, minHeight: D.Tap.button, alignment: .leading)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            if ordering {
                Button { assistant.sayToThem(item, ordering: true) } label: {
                    VStack(spacing: D.Space.line) {
                        Image(systemName: "speaker.wave.2.fill").sized(D.Icon.regular)
                        Text("说英文").sized(D.Text.tab, .semibold)
                    }
                    .foregroundStyle(Color.jade)
                    .frame(width: 60, height: D.Tap.button)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, D.Space.edge)
        .padding(.vertical, D.Space.gap)
    }

    func interpreter(_ line: Interpreted) -> some View {
        let big = line.hers ? line.english : line.chinese, small = line.hers ? line.chinese : line.english
        return VStack(spacing: D.Space.inset) {
            SpeechBubble(tail: .top) {
                VStack(alignment: .leading, spacing: D.Space.gap) {
                    if !line.hers { Text("对方说：").sized(D.Text.body).foregroundStyle(D.quietInk) }
                    Text(big).sized(D.Text.talk, .semibold).lineSpacing(4)
                    Text(small).sized(D.Text.body).foregroundStyle(D.quietInk)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            HStack(spacing: D.Space.inset) {
                // The red button is for her own next sentence.
                smallButton(line.hers ? "再说一次" : "再听一次", "Again", .other) { assistant.sayAgain() }
                smallButton(line.hers ? "听对方说" : "请对方再说", line.hers ? "Their turn" : "Ask them again", .main) { assistant.hearThem() }
            }
        }
    }

    /// One stop near her. The star makes it the stop on the home screen.
    func nearStop(_ stop: BusStop) -> some View {
        let mine = stop.id == store.busStop.trimmingCharacters(in: .whitespaces)
        return VStack(alignment: .leading, spacing: D.Space.gap) {
            HStack(spacing: D.Space.gap) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(stop.name.capitalized).sized(D.Text.note, .semibold).lineLimit(2)
                    Text("走路 \(stop.walk) min").sized(D.Text.body)
                    english("\(stop.walk) min walk")
                }
                Spacer(minLength: 4)
                Button { assistant.keepStop(stop) } label: {
                    VStack(spacing: D.Space.line) {
                        Image(systemName: mine ? "star.fill" : "star").sized(D.Icon.regular)
                        Text(mine ? "常用" : "设常用").sized(D.Text.tab, mine ? .semibold : .regular)
                    }
                    .foregroundStyle(mine ? Color.jade : D.quietInk)
                    .frame(width: 58, height: 52)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
            busCard(stop.buses)
        }
    }

    func busCard(_ buses: [BusTime]) -> some View {
        VStack(spacing: 0) {
            ForEach(buses) { bus in
                HStack(spacing: D.Space.inset) {
                    Text(bus.line).sized(D.Text.body, .semibold)
                    Text("往 " + bus.heading).sized(D.Text.body).lineLimit(2).minimumScaleFactor(0.8)
                    Spacer(minLength: 4)
                    HStack(alignment: .firstTextBaseline, spacing: D.Space.inline) {          // the number stands out; "min" stays regular
                        Text(bus.minutes < 1 ? "快到了" : "\(bus.minutes)").sized(D.Text.body, .semibold)
                        if bus.minutes >= 1 { Text("min").sized(D.Text.body) }
                    }
                    .foregroundStyle(Color.ink)
                    .accessibilityElement(children: .combine)
                }
                .padding(.vertical, D.Space.inset)      // 12 pt above and below the words, as in every list row
                .frame(minHeight: D.Tap.row)
                if bus.id != buses.last?.id { Rectangle().fill(Color.divider).frame(height: 1) }          // one-off: the 1 pt list divider
            }
        }
        .padding(.horizontal, D.Space.edge)
        .card()
    }

    /// 今天 | 明天 above the hours: two chips, the day on screen filled in. Switching shows no bubble of hers: it is like flipping a page.
    func weatherDays(_ weather: WeatherCard) -> some View {
        HStack(spacing: D.Space.gap) {
            dayButton("今天", "Today", on: weather.day == 0) { assistant.run(weather.asked + "今日天氣", shown: "") }
            dayButton("明天", "Tomorrow", on: weather.day == 1) { assistant.run(weather.asked + "聽日天氣", shown: "") }
            Spacer(minLength: 0)
        }
    }

    private func dayButton(_ words: String, _ meaning: String, on: Bool, go: @escaping () -> Void) -> some View {
        DouDouChip(title: words, meaning: store.showEnglish ? meaning : nil, isChosen: on, fillsWidth: false) { if !on { go() } }
        .accessibilityLabel(words + "的天气")
    }

    func hourList(_ hours: [HourRow]) -> some View {
        VStack(spacing: 0) {
            ForEach(hours) { hour in
                HStack(spacing: D.Space.gap) {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(hour.time.simplified).sized(D.Text.body, .semibold).lineLimit(1).minimumScaleFactor(0.7)
                        english(hour.timeEn)
                    }
                    .frame(width: 108, alignment: .leading)
                    Image(systemName: hour.icon).sized(D.Icon.regular).frame(width: 32)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(hour.word.simplified).sized(D.Text.body, hour.wet ? .semibold : .regular).lineLimit(1).minimumScaleFactor(0.7)
                        english(hour.wordEn)
                    }
                    Spacer(minLength: 4)
                    Text(hour.temp).sized(D.Text.body, .semibold).foregroundStyle(Color.ink)
                }
                .foregroundStyle(hour.wet ? Color(red: 0.11, green: 0.36, blue: 0.54) : Color.ink)      // rain in blue
                .frame(minHeight: D.Tap.button)
                if hour.id != hours.last?.id { Rectangle().fill(Color.divider).frame(height: 1) }
            }
        }
        .padding(.horizontal, D.Space.edge)
        .padding(.vertical, D.Space.inline)
        .card()
    }

    /// Pressing it opens the same place in Apple's Weather app.
    func weatherCard(_ weather: WeatherCard) -> some View {
        Button { assistant.openWeatherApp() } label: { weatherFacts(weather) }
            .buttonStyle(.plain)
    }

    /// His face beside the numbers, what to bring under them, and the Weather app in the corner. No speech bubble: this is his answer.
    func weatherFacts(_ weather: WeatherCard) -> some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            HStack(alignment: .center, spacing: D.Space.inset) {
                answering
                VStack(alignment: .leading, spacing: D.Space.line) {
                    HStack(spacing: D.Space.gap) {
                        Image(systemName: weather.icon).sized(D.Icon.large).foregroundStyle(DouDouTheme.busInk)
                        Text(weather.now).sized(D.Text.title, .heavy)
                    }
                    Text(weather.range).sized(D.Text.body, .semibold)
                    Text(weather.place).sized(D.Text.body).foregroundStyle(D.quietInk)
                }
                Spacer(minLength: 0)
            }
            // 「记得带伞。」: what she should do about it, as his remark under the numbers
            Text(assistant.say.simplified).sized(D.Text.body).italic().foregroundStyle(Color.ink)
                .contentShape(Rectangle())
                .onTapGesture { if assistant.phase == .idle { assistant.repeatLast() } }
                .accessibilityHint("按一下再听一次")
            english(assistant.english)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(D.Space.inset)
        .overlay(alignment: .topTrailing) {
            HStack(spacing: D.Space.inline) {
                Text("天气").sized(D.Text.tab, .semibold)
                Image(systemName: "arrow.up.right").sized(D.Icon.small, .bold)
            }
            .foregroundStyle(Color.jade)
            .frame(minWidth: 44, minHeight: D.Tap.min)
            .padding(.trailing, D.Space.inset)
            .accessibilityLabel("打开 Weather app")
        }
        .card(fill: DouDouTheme.weatherCardFill)          // 65% white, soft shadow, no outline
        .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
    }
}
