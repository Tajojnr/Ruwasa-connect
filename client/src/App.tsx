import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/analytics"} component={Home} />
      <Route path={"/report"} component={Home} />
      <Route path={"/requests"} component={Home} />
      <Route path={"/facility-requests"} component={Home} />
      <Route path={"/cases"} component={Home} />
      <Route path={"/field"} component={Home} />
      <Route path={"/field-checkin"} component={Home} />
      <Route path={"/facilities"} component={Home} />
      <Route path={"/updates"} component={Home} />
      <Route path={"/notifications"} component={Home} />
      <Route path={"/resources"} component={Home} />
      <Route path={"/coverage"} component={Home} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
