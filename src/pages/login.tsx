import Input from "@/components/forms/input/input";
import styles from "@/styles/login.module.scss";
import { faEnvelope, faLock } from "@fortawesome/free-solid-svg-icons";
import Button from "@/components/buttons/button/button";
import ToggleSwitch from "@/components/forms/toggleSwitch/toggleSwitch";
import Logo from "@/assets/logo.svg";
import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/alert/alert";
import { login } from "../utils/requesters/requester";
import { useRouter } from "next/router";
import Head from "next/head";
import SplashScreen from "@/components/splashScreen/splashScreen.module";
import { AlertType } from "@/utils/interfaces";
import {
  decodeToken,
  formatterEmail,
  getLocalStorage,
  isAuth,
  isAuthAdmin,
  isAuthUser,
  setLocalStorage,
} from "@/utils/functions";

export default function Login() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  const [isValidEmail, setIsValidEmail] = useState(true);
  
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");
  const [alertError, setAlertError] = useState(false);

  useEffect(() => {
    if (isAuth() && getLocalStorage("infr_remember") == "true") {
      if (isAuthUser()) {
        router.push("/user");
      } else if (isAuthAdmin()) {
        router.push("/admin");
      } else {
        restartStorage();
        setIsLoading(false);
      }
    } else {
      restartStorage();
      setIsLoading(false);
    }
  }, [router]);

  const restartStorage = () => {
    localStorage.removeItem("infr_remember");
    localStorage.removeItem("infr_token");
  };

  const onClick = async () => {
    if (!formatterEmail(email)) {
      setIsValidEmail(false);
    }

    if (formatterEmail(email)) {
      login(email, password).then((res) => {
        if (res.auth && res.token != undefined && res.token != "") {
          setLocalStorage("infr_token", res.token ?? "");
          setLocalStorage("infr_remember", `${remember}`);

          const decodedToken = decodeToken(res.token ?? "");
          const role = decodedToken ? decodedToken.role : "";

          if (role.includes("ROLE_ADMIN")) {
            router.push("/admin");
          } else if (role.includes("ROLE_COMMON")) {
            router.push("/user");
          } else {
            setAlertError(true);
            setAlertMessage("Erro ao verificar permissões!");
          }
        } else {
          setAlertError(true);
          setAlertMessage("Erro ao fazer login!");
        }
      });
    }
  };

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <>
      <Head>
        <title>Infra Reporte - Login</title>
      </Head>
      <Alert
        isShow={alertError}
        text={alertMessage}
        type={AlertType.error}
        onClose={() => {
          setAlertError(false);
        }}
      />
      <div className={styles.loginBody}>
        <div className={styles.mobileElipses}></div>
        <div className={styles.loginContainer}>
          <div className={styles.loginImage}>
            <Logo />
          </div>
          <Input
            value={email}
            placeholder="E-mail"
            type="text"
            icon={faEnvelope}
            onChange={(value) => {
              setEmail(value);
              setIsValidEmail(formatterEmail(value));
            }}
            invalidText="Email inválido!"
            isValid={isValidEmail}
          />
          <Input
            value={password}
            placeholder="Senha"
            type="password"
            icon={faLock}
            onChange={(value) => {
              setPassword(value);
            }}
            onEnter={() => onClick()}
            invalidText="Senha inválida!"
            isValid={true}
          />
          <div className={styles.loginToggle}>
            <ToggleSwitch
              text="Lembrar-me"
              onClick={() => {
                setRemember(!remember);
              }}
            />
            <Link href="/forgotPassword">Esqueceu sua senha?</Link>
          </div>
          <Button text="Entrar" onClick={onClick} />
          <p className={styles.hasCount}>
            Não tem conta? <Link href="signUp">Criar uma</Link>
          </p>
        </div>
      </div>
    </>
  );
}
