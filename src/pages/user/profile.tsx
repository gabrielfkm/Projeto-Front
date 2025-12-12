import Input from "@/components/forms/input/input";
import {
  faCircleExclamation,
  faEnvelope,
  faLock,
  faTrashCan,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import Button from "@/components/buttons/button/button";
import { useEffect, useRef, useState } from "react";
import Alert from "@/components/alert/alert";
import Head from "next/head";
import styles from "@/styles/user/profile.module.scss";
import NavBar from "@/components/user/general/navBar/navBar";
import SideBar from "@/components/user/general/sideBar/sideBar";
import BottomBar from "@/components/user/general/bottomBar/bottomBar";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import {
  decodeToken,
  formatterEmail,
  formatterName,
  formatterPassword,
  getLocalStorage,
  isAuthUser,
} from "@/utils/functions";
import { useRouter } from "next/router";
import { AlertType } from "@/utils/interfaces";
import { deleteUser } from "../../utils/requesters/requester";
import { editUser } from "../../utils/requesters/user/requester";

export default function Profile() {
  const modalRef = useRef(null);
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  const [isValidName, setIsValidName] = useState(true);
  const [isValidEmail, setIsValidEmail] = useState(true);
  const [isValidPassword, setIsValidPassword] = useState(true);
  const [isValidPassword2, setIsValidPassword2] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpen2, setIsModalOpen2] = useState(false);
  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  useEffect(() => {
    if (isAuthUser()) {
      //Está autenticado
    } else {
      router.push("/login");
    }
  }, [router]);

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !(modalRef.current as any).contains(event.target)) {
      setIsModalOpen(false);
      setIsModalOpen2(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setName(decodeToken(getLocalStorage("infr_token") ?? "")?.name ?? "");
    setEmail(decodeToken(getLocalStorage("infr_token") ?? "")?.sub ?? "");
  }, []);

  const onUpdate = async () => {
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

  const confirmUpdate = () => {
    editUser(name, email, password).then((response) => {
      setAlertMessage(response.message);
      setIsModalOpen(false);
      if (response.success) {
        setAlertSuccess(true);

        setTimeout(() => {
          localStorage.removeItem("infr_remember");
          router.push("/login");
        }, 1500);
      } else {
        setAlertError(true);
      }
    });
  };

  const onDelete = () => {
    setIsModalOpen2(true);
  };

  const confirmDelete = () => {
    deleteUser().then((response) => {
      setIsModalOpen2(false);
      if (response.success) {
        setAlertMessage("Conta deletada com sucesso!");
        setAlertSuccess(true);

        setTimeout(() => {
          localStorage.removeItem("infr_remember");
          router.push("/login");
        }, 1500);
      } else {
        setAlertMessage("Erro ao deletar conta!");
        setAlertError(true);
      }
    });
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Editar Perfil</title>
      </Head>
      <ConfirmModal
        isModalOpen={isModalOpen}
        icon={faCircleExclamation}
        title="Tem certeza que deseja atualizar seus dados?"
        colorTheme="green"
        titleButton="Sim"
        onClick={confirmUpdate}
        onCancel={() => {
          setIsModalOpen(false);
        }}
      />
      <ConfirmModal
        isModalOpen={isModalOpen2}
        icon={faTrashCan}
        title="Tem certeza que deseja deletar sua conta?"
        colorTheme="red"
        titleButton="Excluir"
        onClick={confirmDelete}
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
      <NavBar />
      <SideBar />
      <BottomBar />
      <div ref={modalRef} className={styles.profileBody}>
        <div className={styles.profileContainer}>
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
            invalidText={
              formatterPassword(password2) && password != password2
                ? "Senhas não coincidem!"
                : "Senha inválida!"
            }
            isValid={isValidPassword2}
          />
          <Button text="Atualizar" onClick={onUpdate} />
          <Button
            icon={faTrashCan}
            text="Excluir perfil"
            onClick={onDelete}
            className={styles.deleteProfile}
          />
        </div>
      </div>
    </>
  );
}
