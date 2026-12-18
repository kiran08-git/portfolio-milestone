import { AppProvider } from "./context/AppContext.jsx";
import { AppRoutes } from "./routes/AppRoutes.jsx";

export function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

export default App;
