import { useEffect, useState } from "react";
import styles from "@/styles/forgotPassword.module.scss";
import Input from "@/components/forms/input/input";
import {
  faCircleExclamation,
  faEnvelope,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import Button from "@/components/buttons/button/button";
import { useRouter } from "next/navigation";
import Code from "@/components/forms/code/code";
import { formatterEmail, formatterPassword } from "@/utils/functions";
import Head from "next/head";
import ArrowBack from "@/components/general/arrowBack/arrowBack";
import {
  forgotPassword,
  forgotPasswordCheckCode,
  forgotPasswordSendEmail,
} from "../utils/requesters/requester";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import { AlertType } from "@/utils/interfaces";
import Alert from "@/components/alert/alert";

export default function ForgotPassword() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [isValidEmail, setIsValidEmail] = useState(true);

  const [code, setCode] = useState("");
  const [isValidCode, setIsValidCode] = useState(true);

  const [password, setPassword] = useState("");
  const [isValidPassword, setIsValidPassword] = useState(true);
  const [password2, setPassword2] = useState("");
  const [isValidPassword2, setIsValidPassword2] = useState(true);

  const [page, setPage] = useState("initial");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpen2, setIsModalOpen2] = useState(false);

  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  const sendEmail = () => {
    if (!formatterEmail(email)) {
      setIsValidEmail(false);
    }

    if (formatterEmail(email)) {
      setIsModalOpen(true);
    }
  };

  const confirmSendEmail = () => {
    setIsModalOpen(false);
    forgotPasswordSendEmail(email).then((response) => {
      if (response.success) {
        setPage("code");
      } else {
        setAlertMessage(response.message);
        setAlertError(true);
      }
    });
  };

  const onCancel = () => {
    router.back();
  };

  const onConfirm = () => {
    if (isValidCode) {
      forgotPasswordCheckCode(email, code).then((response) => {
        if (response.success) {
          setPage("new password");
        } else {
          setAlertMessage(response.message);
          setAlertError(true);
        }
      });
    } else {
      setAlertMessage("Código inválido!");
      setAlertError(true);
    }
  };

  const onUpdatePassword = () => {
    if (!formatterPassword(password)) {
      setIsValidPassword(false);
    }

    if (!formatterPassword(password2) || password != password2) {
      setIsValidPassword2(false);
    }

    if (
      formatterPassword(password) &&
      formatterPassword(password2) &&
      password == password2
    ) {
      setIsModalOpen2(true);
    }
  };

  const confirmUpdatePassword = () => {
    setIsModalOpen2(false);
    forgotPassword(email, password, code).then((response) => {
      setAlertMessage(response.message);
      if (response.success) {
        setAlertSuccess(true);

        setTimeout(() => {
          router.push("/login");
        }, 1500);
      } else {
        setAlertError(true);
      }
    });
  };

  if (page == "initial") {
    return (
      <>
        <Head>
          <title>Infra Reporte - Recuperar senha</title>
        </Head>
        <ArrowBack title="" />
        <ConfirmModal
          isModalOpen={isModalOpen}
          icon={faCircleExclamation}
          title="O email está correto?"
          colorTheme="green"
          titleButton="Sim"
          onClick={confirmSendEmail}
          onCancel={() => {
            setIsModalOpen(false);
          }}
        />
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
        />
        <div className={styles.forgotPasswordBody}>
          <div className={styles.forgotPasswordContainer}>
            <div className={styles.forgotPasswordTitle}>
              <h2>Esqueceu sua senha?</h2>
              <p>
                Digite seu e-mail cadastrado para que possamos enviar o código e
                alterar sua senha
              </p>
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
            <div className={styles.groupButton}>
              <Button text="Cancelar" hover={true} onClick={onCancel} />
              <div className={styles.space}></div>
              <Button text="Continuar" onClick={sendEmail} />
            </div>
          </div>
        </div>
      </>
    );
  } else if (page == "code") {
    return (
      <>
        <Head>
          <title>Infra Reporte - Recuperar senha</title>
        </Head>
        <ArrowBack title="" />
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
        />
        <div className={styles.forgotPasswordBody}>
          <div className={styles.forgotPasswordContainer}>
            <div className={styles.forgotPasswordTitle}>
              <h2>Digite o código </h2>
              <p>O código foi enviado para seu e-mail</p>
            </div>
            <Code
              code={code}
              onChange={(newCode, isValid) => {
                setIsValidCode(isValid);
                setCode(newCode);
              }}
            />
            <div className={styles.groupButton}>
              <Button text="Cancelar" hover={true} onClick={onCancel} />
              <div className={styles.space}></div>
              <Button text="Confirmar" onClick={onConfirm} />
            </div>
          </div>
        </div>
      </>
    );
  } else {
    return (
      <>
        <Head>
          <title>Infra Reporte - Recuperar senha</title>
        </Head>
        <ConfirmModal
          isModalOpen={isModalOpen2}
          icon={faCircleExclamation}
          title="Tem certeza que deseja salvar?"
          colorTheme="green"
          titleButton="Sim"
          onClick={confirmUpdatePassword}
          onCancel={() => {
            setIsModalOpen2(false);
          }}
        />
        <Alert
          isShow={alertSuccess}
          text={alertMessage}
          type={AlertType.success}
          onClose={() => {
            setAlertSuccess(false);
          }}
        />
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
        />
        <ArrowBack title="" />
        <div className={styles.forgotPasswordBody}>
          <div className={styles.forgotPasswordContainer}>
            <div
              className={`${styles.forgotPasswordTitle} ${styles.marginBottom}`}
            >
              <h2>Digite uma nova senha</h2>
            </div>
            <Input
              value={password}
              placeholder="Senha"
              type="password"
              icon={faLock}
              onChange={(value) => {
                setPassword(value);
                setIsValidPassword(formatterPassword(value));
              }}
              isValid={isValidPassword}
            />
            <Input
              value={password2}
              placeholder="Confirmar senha"
              type="password"
              icon={faLock}
              onChange={(value) => {
                setPassword2(value);
                setIsValidPassword2(
                  formatterPassword(value) && value == password
                );
              }}
              isValid={isValidPassword2}
            />
            <div className={styles.groupButton}>
              <Button text="Cancelar" hover={true} onClick={onCancel} />
              <div className={styles.space}></div>
              <Button text="Atualizar" onClick={onUpdatePassword} />
            </div>
          </div>
        </div>
      </>
    );
  }
}
