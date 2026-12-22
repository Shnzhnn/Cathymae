import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {MotionConfig} from 'framer-motion';
import {StoreProvider} from './context/Store';
import {Toast} from './components/common/UI';
import {AppRoutes} from './routes/AppRoutes';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><MotionConfig reducedMotion="user"><BrowserRouter><StoreProvider><AppRoutes/><Toast/></StoreProvider></BrowserRouter></MotionConfig></React.StrictMode>
);
