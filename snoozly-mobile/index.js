import { registerRootComponent } from 'expo';
import App from './App';

// registerRootComponent appelle AppRegistry.registerComponent('main', () => App)
// et configure aussi l'environnement Expo (web ou natif).
registerRootComponent(App);
