import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';
import Map from './pages/Map/Map';
import { useEffect, useState } from 'react';
import SplashScreen from './components/SplashScreen/SplashScreen';
import Dock from './pages/Dockument/Dock';
import NetworkOnboarding from './pages/Home/Networkonboarding';

function App() {
  const [isLoading, setIsLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    },2500)

  return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/map" element={<Map />} />
        <Route path="/dock" element={<Dock />} />
        <Route path='/networkboard' element={<NetworkOnboarding onEnter={() => {}} />} />
      </Routes>
    </Layout>
  );
}

export default App;