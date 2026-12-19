import SwiftUI

@main
struct MomHelperApp: App {
    var body: some Scene {
        WindowGroup {
            HomeView()
                .environmentObject(Assistant.shared)
                .environmentObject(Store.shared)
                .preferredColorScheme(.light)
        }
    }
}
