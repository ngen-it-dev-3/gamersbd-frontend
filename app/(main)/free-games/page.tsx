import DesktopGamesSection from '@/components/freeGames/DesktopGamesSection';
import FreeGamesHeroSection from '@/components/freeGames/FreeGamesHeroSection';
import FreeMobileGamesSection from '@/components/freeGames/FreeMobileGamesSection';
import MobileGameGenresSection from '@/components/freeGames/MobileGameGenresSection';
import React from 'react';

const page = () => {
    return (
        <>
            <FreeGamesHeroSection />
            <DesktopGamesSection />
            <FreeMobileGamesSection />
            <MobileGameGenresSection />
        </>
    );
};

export default page;