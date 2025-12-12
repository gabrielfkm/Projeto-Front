import Input from "@/components/forms/input/input";
import styles from "@/styles/signUp.module.scss";
import {
  faCircleExclamation,
  faEnvelope,
  faLock,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import Button from "@/components/buttons/button/button";
import { useEffect, useRef, useState } from "react";
import Alert from "@/components/alert/alert";
import ArrowBack from "@/components/general/arrowBack/arrowBack";
import Head from "next/head";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import { AlertType } from "@/utils/interfaces";
import {
  formatterEmail,
  formatterName,
  formatterPassword,
} from "@/utils/functions";
import { createUser } from "../utils/requesters/requester";
import { useRouter } from "next/router";

export default function SingUp() {
  const router = useRouter();
  const modalRef = useRef(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  const [isValidName, setIsValidName] = useState(true);
  const [isValidEmail, setIsValidEmail] = useState(true);
  const [isValidPassword, setIsValidPassword] = useState(true);
  const [isValidPassword2, setIsValidPassword2] = useState(true);

  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Erro ao cadastrar usuário!");

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !(modalRef.current as any).contains(event.target)) {
      setIsModalOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const onClick = async () => {
    if (!formatterName(name)) {
      setIsValidName(false);
    }

    if (!formatterEmail(email)) {
      setIsValidEmail(false);
    }

    if (!formatterPassword(password)) {
      setIsValidPassword(false);
    }

    if (!formatterPassword(password2) || password != password2) {
      setIsValidPassword2(false);
    }

    if (
      formatterName(name) &&
      formatterEmail(email) &&
      formatterPassword(password) &&
      formatterPassword(password2) &&
      password == password2
    ) {
      setIsModalOpen(true);
    }
  };

  const confirmCreate = () => {
    setIsModalOpen(false);
    createUser(name, email, password).then((response) => {
      if (response.success) {
        setAlertMessage("Usuário cadastrado com sucesso!");
        setAlertSuccess(true);

        setTimeout(() => {
          router.push("/login");
        }, 1500);
      } else {
        setAlertError(true);
        setAlertMessage(response.message);
      }
    });
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Cadastrar conta</title>
      </Head>
      <ConfirmModal
        isModalOpen={isModalOpen}
        icon={faCircleExclamation}
        title="Todos os dados estão corretos?"
        colorTheme="green"
        titleButton="Sim"
        onClick={confirmCreate}
        onCancel={() => {
          setIsModalOpen(false);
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
      <ArrowBack title="Cadastrar" />
      <div ref={modalRef} className={styles.signUpBody}>
        <div className={styles.signUpContainer}>
          <Input
            value={name}
            placeholder="Nome"
            type="text"
            icon={faUser}
            onChange={(value) => {
              setName(value);
              setIsValidName(formatterName(value));
            }}
            invalidText="Nome inválido!"
            isValid={isValidName}
          />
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
              setIsValidPassword(formatterPassword(value));
            }}
            invalidText="Senha inválida!"
            isValid={isValidPassword}
          />
          <Input
            value={password2}
            placeholder="Confirmar Senha"
            type="password"
            icon={faLock}
            onChange={(value) => {
              setPassword2(value);
              setIsValidPassword2(
                formatterPassword(value) && value == password
              );
            }}
            onEnter={() => onClick()}
            invalidText={
              formatterPassword(password2) && password != password2
                ? "Senhas não coincidem!"
                : "Senha inválida!"
            }
            isValid={isValidPassword2}
          />
          <Button text="Cadastrar" onClick={onClick} />
        </div>
      </div>
    </>
  );
}
