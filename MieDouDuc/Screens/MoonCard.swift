import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// A month of the lunar calendar: the ordinary date big, the lunar one under it, festivals in red.
struct MoonCard: View {
    let month: MoonMonth
    let english: Bool
    let turn: (Int) -> Void
    let find: (String) -> Void       // which good days to mark
    @State private var chosen: Int? = nil

    private var today: Int? {
        let now = Calendar.current.dateComponents([.year, .month, .day], from: Date())
        return now.year == month.year && now.month == month.month ? now.day : nil
    }

    private var picked: MoonDay? {
        let day = chosen ?? month.chosen ?? today ?? 1
        return month.days.first { $0.id == day }
    }

    var body: some View {
        ScrollViewReader { page in
        VStack(spacing: D.Space.gap) {
            HStack {
                arrow("chevron.left", "上个月", -1)
                Spacer()
                Text(verbatim: "\(month.year)年\(month.month)月").sized(D.Text.body, .semibold)
                Spacer()
                arrow("chevron.right", "下个月", 1)
            }
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: D.Space.line), count: 7), spacing: D.Space.inline) {
                ForEach(WeekName.short, id: \.self) { Text($0).sized(15, .semibold).foregroundStyle(Color.ink.opacity(0.7)) }
                ForEach(0..<month.lead, id: \.self) { space in Color.clear.frame(height: 1).id("space\(space)") }
                ForEach(month.days) { day in square(day) }
            }
            if let picked {
                VStack(spacing: D.Space.line) {
                    Text(verbatim: "\(month.month)月\(picked.id)日").sized(D.Text.body)
                    Text(picked.whole).sized(D.Text.body, .semibold).multilineTextAlignment(.center)
                    if english { Text(picked.english).sized(D.Text.small).foregroundStyle(Color.ink.opacity(0.75)) }
                    if !picked.luck.goodWords.isEmpty { luckLine("宜", picked.luck.goodWords, picked.luck.goodEnglish, Color.jade) }
                    if !picked.luck.badWords.isEmpty { luckLine("忌", picked.luck.badWords, picked.luck.badEnglish, Color.ink) }
                    if !picked.luck.clash.isEmpty { luckLine("冲", "属\(picked.luck.clash)的人，大事改天做", "\(picked.luck.clashEnglish) years: leave big things for another day", Color.ink) }
                    if !picked.luck.term.isEmpty { luckLine("节", picked.luck.term, picked.luck.termEnglish, Color.ink) }
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, D.Space.gap)
                .padding(.horizontal, D.Space.inset)
                .background(.chip, in: RoundedRectangle(cornerRadius: D.Radius.chip))
                .id("moonDetail")
                goodDays
            }
        }
        .padding(D.Space.inset)
        .card()
        // Pressing a date brings the yellow box with that day's details into view.
        .onChange(of: chosen) { if chosen != nil { withAnimation { page.scrollTo("moonDetail", anchor: .center) } } }
        }
    }

    /// "宜 搬家、结婚"
    private func luckLine(_ mark: String, _ words: String, _ translated: String, _ color: Color) -> some View {
        HStack(alignment: .top, spacing: D.Space.gap) {
            Text(mark).sized(D.Text.note, .semibold).foregroundStyle(.white)
                .frame(minWidth: 30, minHeight: 30)
                .background(color, in: Circle())
            VStack(alignment: .leading, spacing: 0) {
                Text(words).sized(D.Text.note, .semibold)
                if english { Text(translated).sized(D.Text.small).foregroundStyle(Color.ink.opacity(0.75)) }
            }
            .frame(maxWidth: .infinity, minHeight: 30, alignment: .leading)
        }
        .padding(.top, D.Space.inline)
        .accessibilityElement(children: .combine)
    }

    private static let deeds = [("move", "搬家", "Moving"), ("wed", "结婚", "Wedding"), ("open", "开张", "Business"), ("travel", "出远门", "Trip"),
                                ("build", "装修", "Renovate"), ("sign", "签约", "Sign papers"), ("pray", "拜神", "Worship"), ("clean", "大扫除", "Big clean")]

    /// Press one and its good days are marked in the month above. Press it again to clear them.
    private var goodDays: some View {
        VStack(spacing: D.Space.gap) {
            Text("想找哪种好日子？").sized(D.Text.note, .semibold)
            if english { Text("Find good days for").sized(D.Text.small) }
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: D.Space.gap), count: 4), spacing: D.Space.gap) {
                ForEach(Self.deeds, id: \.0) { deed in
                    let on = month.want == deed.0
                    Button { find(on ? "" : deed.0) } label: {
                        VStack(spacing: 0) {
                            Text(deed.1).sized(D.Text.note, .semibold)
                            if english { Text(deed.2).sized(D.Text.small) }
                        }
                        .lineLimit(1).minimumScaleFactor(0.6)
                        .foregroundStyle(on ? Color.white : Color.ink)
                        .frame(maxWidth: .infinity, minHeight: D.Tap.min)
                        .background(on ? Color.jade : Color.white, in: RoundedRectangle(cornerRadius: D.Radius.chip))
                        .overlay(RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(on ? Color.jade : Color.jade, lineWidth: 1))
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
            Text("传统说法，每本通胜不同，只供参考").sized(D.Text.small).foregroundStyle(Color.ink.opacity(0.75)).multilineTextAlignment(.center)
            if english { Text("Tradition. Almanacs differ, so just a guide.").sized(D.Text.small).foregroundStyle(Color.ink.opacity(0.75)) }
        }
        .padding(.top, D.Space.inline)
    }

    private func arrow(_ icon: String, _ name: String, _ by: Int) -> some View {
        Button {
            chosen = nil
            turn(by)
        } label: {
            Image(systemName: icon).sized(20, .bold).foregroundStyle(Color.jade)
                .frame(width: 52, height: 48)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(name)
    }

    private func square(_ day: MoonDay) -> some View {
        let now = day.id == today
        let mine = day.id == picked?.id
        let good = !month.want.isEmpty && day.luck.good.contains(month.want)
        let special = !day.feast.isEmpty || day.moon.hasSuffix("月") || day.moon == "十五"
        return Button { chosen = day.id } label: {
            VStack(spacing: 0) {
                Text(verbatim: "\(day.id)").sized(D.Text.body, .semibold).foregroundStyle(now ? Color.white : Color.ink)
                Text(day.feast.isEmpty ? day.moon : day.feast).sized(15, special ? .semibold : .regular)
                    .lineLimit(1).minimumScaleFactor(0.6)
                    .foregroundStyle(now ? Color.white : special ? Color.jade : Color.ink.opacity(0.75))
            }
            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
            .background(now ? Color.jade : good ? Color.jade.opacity(0.16) : Color.clear, in: RoundedRectangle(cornerRadius: D.Radius.chip))
            .overlay(alignment: .topTrailing) {
                if good { Image(systemName: "checkmark.circle.fill").font(.system(size: 15, weight: .bold)).foregroundStyle(.white, Color.jade).offset(x: 2, y: -3) }
            }
            .overlay { if mine && !now { RoundedRectangle(cornerRadius: D.Radius.chip).strokeBorder(Color.jade, lineWidth: 1.5) } }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("\(month.month)月\(day.id)日，" + day.whole + (good ? "，好日子" : ""))
    }
}
