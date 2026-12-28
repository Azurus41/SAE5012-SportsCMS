import { createRoot } from 'react-dom/client';
import HomePage from './HomePage.jsx';
import './styles/fonts.css';
import './styles/base.css';
import './styles/hero.css';
import './styles/story.css';
import './styles/sections.css';

createRoot(document.getElementById('root')).render(<HomePage />);
