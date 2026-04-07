import { useEffect } from 'react';
import { useMCPClient } from '../../hooks/useMCPClient';
import { ChatInterface } from '../../components/ChatInterface';
import { Connection } from '../../components/Connection';

function App() {
    //const { isConnected, tools, connect, disconnect, serverInfo } = useMCPClient();

    // Auto-connect to your backend
    /*useEffect(() => {
        connect("https://x8rhpby3am.eu-central-1.awsapprunner.com");
    }, [connect]);*/

    // Log when component mounts
    useEffect(() => {
        console.log("[API] Component mounted, ChatInterface ready");
    }, []);

    return (
        <div className="app">
            <header>
                <h1>3DEXPERIENCE AI Assistant</h1>
                <Connection
                    isConnected={true}
                //onDisconnect={disconnect}
                //serverInfo={serverInfo}
                />
            </header>

            {true ? (
                <ChatInterface />
            ) : (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Connecting to 3DX AI Gateway...</p>
                </div>
            )}
        </div>
    );
}

export default App;