import { Route, BrowserRouter as Router, Routes } from "react-router";
import { ScrollToTop } from "./components/TailAdminComponents/common/ScrollToTop";
import AppLayout from "./layout/AppLayout";
import BarChart from "./pages/TailAdminPages/Charts/BarChart";
import LineChart from "./pages/TailAdminPages/Charts/LineChart";
import Home from "./pages/Home"
import Blank from "./pages/TailAdminPages/OtherPage/Blank";
import NotFound from "./pages/TailAdminPages/OtherPage/NotFound";
import Badges from "./pages/TailAdminPages/UiElements/Badges";
import Buttons from "./pages/TailAdminPages/UiElements/Buttons";
import Bolmen from "./pages/Sjönivåer/Bolmen";
import Vomb from "./pages/Sjönivåer/Vomb";
import Ringsjon from "./pages/Sjönivåer/Ringsjon";
import Vombverket from "./pages/Produktion/Vombverket";
import Ringsjoverket from "./pages/Produktion/Ringsjoverket";
import Kommuner from "./pages/Vattenförbrukning/WaterUsage";
import ElOverview from "./pages/Electricity/ElectricityOverview";
import { AllaMatare } from "./pages/Electricity/EveryMeter";
import Analysvy from "./pages/Analysvy";
import VerkOverview from "./pages/Produktion/VerkOverview";
import FlowOverview from "./pages/FlowOverView";
import Production from "./pages/Produktion/ProductionDelivery";
import SpecificMunicipalityView from "./pages/Vattenförbrukning/SpecificMunicipalityView";

import SustainabilityPage from "./pages/Sustainability/SustainabilityPage";
import LakeMetrics from "./pages/Sjönivåer/LakeMetrics";
import WaterQuality from "./pages/Vattenkvalitet/WaterQuality";
export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Dashboard Layout */}
          <Route element={<AppLayout />}>
            <Route index path="/" element={<Home />} />

            {/* locationOverview */}
            <Route path="/bolmen" element={<Bolmen/>} />
            <Route path="/vomb" element={<Vomb/>} />
            <Route path="/ringsjon" element={<Ringsjon/>} />
            <Route path="/vombverket" element={<Vombverket/>} />
            <Route path="/ringsjoverket" element={<Ringsjoverket/>} />
            <Route path="/kommuner" element={<Kommuner/>} />
            <Route path="/analysvy" element={<Analysvy/>}/>
            <Route path="/verkoverview" element={<VerkOverview/>}/>
            <Route path="/flowoverview" element={<FlowOverview/>}/>
            <Route path="/production" element={<Production/>}/>
            <Route path="/specificMunicipality" element={<SpecificMunicipalityView/>}/>
            <Route path="/waterquality" element={<WaterQuality/>}/>
            <Route path="/LakeMetrics" element={<LakeMetrics/>}/>
            <Route path="/sustainabilityPage" element={<SustainabilityPage/>}/>
            {/* Others Page */}
            <Route path="/blank" element={<Blank />} />

            {/* Electricity Overview */}
            <Route path="/elOverview" element={<ElOverview />} />
            <Route path="/el_alla" element={<AllaMatare/>} />
            <Route path="/badge" element={<Badges />} />
            <Route path="/buttons" element={<Buttons />} />
            <Route path="/el" element={<ElOverview/>}/>
            {/* Charts */}
            <Route path="/line-chart" element={<LineChart />} />
            <Route path="/bar-chart" element={<BarChart />} />
          </Route>

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
