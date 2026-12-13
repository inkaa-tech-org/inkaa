import '../styles/global.css';
import './navigation';
import './motion-orchestrator';

import './cinema';

import { startLake } from './lake';
const lake = document.querySelector<HTMLCanvasElement>('[data-reflection]');
if (lake) startLake(lake);
