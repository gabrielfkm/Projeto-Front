import styles from "./splashScreen.module.scss";
import Logo from '../../assets/logo.svg';

export default function SplashScreen(){
  return (
    <div className={styles.splashScreenContainer}>
      <Logo/>
    </div>
  );
};
