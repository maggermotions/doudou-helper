import SwiftUI

/// Her screen at the text size the family picked.
private struct MomScreen: View {
    @EnvironmentObject private var store: Store
    var body: some View {
        HomeView()
            .environment(\.textSetting, store.textSize)
            .environment(\.douDouScale, DouDouTextScale.allCases[min(2, max(0, store.textSize))].rawValue)      // v9 components follow the same Standard / Large / XL step
    }
}

@main
struct MieDouDucApp: App {
    init() {
        Actions.registerMedicineAnswers()
        TimerHook.changed = { Assistant.shared.actions.syncTimers() }
    }

    var body: some Scene {
        WindowGroup {
            MomScreen()
                .environmentObject(Assistant.shared)
                .environmentObject(Store.shared)
                .preferredColorScheme(.light)
        }
    }
}
