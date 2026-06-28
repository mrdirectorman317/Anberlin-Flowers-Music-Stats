import { useEffect, useState } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { OverviewPage } from "./pages/OverviewPage";
import { LinksPage } from "./pages/LinksPage";
import { LinkDetailPage } from "./pages/LinkDetailPage";
import { PlatformPage } from "./pages/PlatformPage";
import { PlatformsHubPage } from "./pages/PlatformsHubPage";
import { CampaignsPage } from "./pages/CampaignsPage";
import { CampaignDetailPage } from "./pages/CampaignDetailPage";
import { ReportsPage } from "./pages/ReportsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { seedDemoDataIfEmpty } from "./lib/storage";

function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedDemoDataIfEmpty().finally(() => setReady(true));
  }, []);

  if (!ready) {
    return <div className="min-h-screen flex items-center justify-center text-(--color-muted)">Loading ArtistPulse…</div>;
  }

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/links" element={<LinksPage />} />
          <Route path="/links/:id" element={<LinkDetailPage />} />
          <Route path="/platforms" element={<PlatformsHubPage />} />
          <Route path="/platform/:platform" element={<PlatformPage />} />
          <Route path="/campaigns" element={<CampaignsPage />} />
          <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
