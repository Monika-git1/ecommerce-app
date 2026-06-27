import react from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import ShopContextProvider from './Components/Context/ShopContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <ShopContextProvider>
        <App />
    </ShopContextProvider>
);