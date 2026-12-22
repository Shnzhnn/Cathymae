import {Brand} from '../common/UI';
import {LoginFeatureCards} from './LoginFeatureCards';
import riderArtwork from '../../assets/images/auth/rider/sunset-delivery.jpg';
import './animated-login.css';

export function AnimatedRiderScene() {
  return <aside className="login-scene">
    <img className="login-scene-artwork" src={riderArtwork} alt="" fetchPriority="high"/>
    <div className="login-scene-copy">
      <Brand/>
      <h2>Your<br/>favorites.<br/>At your<br/><em>doorstep.</em></h2>
      <p>Order burgers, pizza, rice meals and more from Foodie Express.</p>
      <LoginFeatureCards/>
    </div>
  </aside>;
}
