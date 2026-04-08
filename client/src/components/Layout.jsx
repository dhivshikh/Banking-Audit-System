import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ children }) => {
    return (
        <div className="flex h-screen overflow-hidden bg-background text-cardForeground font-sans">
            <Sidebar />
            <div className="flex-1 flex flex-col ml-64 relative w-[calc(100%-16rem)] overflow-y-auto">
                <Navbar />
                <main className="p-8 pb-16 min-h-screen bg-background">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
