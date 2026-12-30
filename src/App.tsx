import React from 'react';
import { BottomNav } from './components/BottomNav';
import { MiniAudioPlayer } from './components/MiniAudioPlayer';
import { SearchModal } from './components/SearchModal';
import { SidebarNav } from './components/SidebarNav';
import { Toast } from './components/Toast';
import { AudioProvider } from './context/AudioContext';
import { MisraProvider, useMisra } from './context/MisraContext';
import { AdminScreen } from './screens/AdminScreen';
import { ChatScreen } from './screens/ChatScreen';
import { ContestsScreen } from './screens/ContestsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MagazineScreen } from './screens/MagazineScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { PoemDetailScreen } from './screens/PoemDetailScreen';
import { PoemsScreen } from './screens/PoemsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StudioScreen } from './screens/StudioScreen';

const MisraShell: React.FC = () => {
  const { screen } = useMisra();

  if (screen === 'admin') {
    return (
      <div className="min-h-screen misra-paper-backdrop">
        <AdminScreen />
        <MiniAudioPlayer />
        <SearchModal />
        <Toast />
      </div>
    );
  }

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <HomeScreen />;
      case 'poems':
        return <PoemsScreen />;
      case 'poem-detail':
        return <PoemDetailScreen />;
      case 'magazine':
        return <MagazineScreen />;
      case 'contests':
        return <ContestsScreen />;
      case 'studio':
        return <StudioScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      case 'messages':
        return <MessagesScreen />;
      case 'chat':
        return <ChatScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen misra-paper-backdrop text-ink flex flex-col lg:flex-row">
      <SidebarNav />
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <main className="flex-1 flex flex-col min-w-0 animate-misra-fade" key={screen}>
          {renderScreen()}
        </main>
        {screen !== 'chat' && <BottomNav />}
      </div>
      <MiniAudioPlayer />
      <SearchModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <MisraProvider>
      <AudioProvider>
        <MisraShell />
      </AudioProvider>
    </MisraProvider>
  );
}
