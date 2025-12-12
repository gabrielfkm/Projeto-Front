import styles from "./levelSecurity.module.scss";

interface IlevelSecurity {
  password: string;
}

//L1 (vermelho): obedece apenas a 1 critério
//L2 (amarelo): obedece apenas a 2 critérios
//L3 (azul): obedece apenas a 3 critérios
//L4 (verde): obedece a todos os 4 critérios

function numberLevelPassoword(password: string) {
  const hasLowercaseLetters = /[a-z]/.test(password);
  const hasCapitalcaseLetters = /[A-Z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialCharacters = /[!@#$%^&*()_+{}\[\]:;<>,.?~\\-]/.test(password);

  let contagemCritérios = [
    hasLowercaseLetters,
    hasCapitalcaseLetters,
    hasNumbers,
    hasSpecialCharacters,
  ].filter(Boolean).length;

  if(password.length < 8 && contagemCritérios == 4){
    contagemCritérios--;
  }

  return contagemCritérios;
}

export default function LevelSecurity(props: IlevelSecurity) {
  return (
    <>
    <p className={styles.levelSecurityTitle}>Nível de segurança:</p>
    <div
      className={`${styles.levelSecurityContainer} ${
        numberLevelPassoword(props.password) == 1 && styles.levelSecurityL1
      } ${
        numberLevelPassoword(props.password) == 2 && styles.levelSecurityL2
      } ${
        numberLevelPassoword(props.password) == 3 && styles.levelSecurityL3
      } ${
        numberLevelPassoword(props.password) == 4 && styles.levelSecurityL4
      }`}
    >
      <div className={styles.levelSecurityItem1}></div>
      <div className={styles.levelSecurityItem2}></div>
      <div className={styles.levelSecurityItem3}></div>
      <div className={styles.levelSecurityItem4}></div>
    </div>
    </>
  );
}
