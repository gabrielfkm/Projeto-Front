import Alert from "@/components/alert/alert";
import Button from "@/components/buttons/button/button";
import Input from "@/components/forms/input/input";
import ArrowBack from "@/components/general/arrowBack/arrowBack";
import NabBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import { deleteUser } from "../../utils/requesters/requester";
import { editAdmin } from "../../utils/requesters/admin/requester";
import styles from "@/styles/admin/profile.module.scss";
import {
  decodeToken,
  formatterEmail,
  formatterName,
  formatterPassword,
  getLocalStorage,
  isAuthAdmin,
} from "@/utils/functions";
import { AlertType } from "@/utils/interfaces";
import { faEnvelope, faUser } from "@fortawesome/free-regular-svg-icons";
import {
  faPenToSquare,
  faTrashCan,
  faUserPlus,
} from "@fortawesome/free-solid-svg-icons";
import { faLock } from "@fortawesome/free-solid-svg-icons/faLock";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

export default function Profile() {
  const modalRef = useRef(null);
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");

  const [isValidName, setIsValidName] = useState(true);
  const [isValidEmail, setIsValidEmail] = useState(true);
  const [isValidPassword, setIsValidPassword] = useState(true);
  const [isValidRepeatPassword, setIsValidRepeatPassword] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpen2, setIsModalOpen2] = useState(false);

  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  useEffect(() => {
    if (isAuthAdmin()) {
      //Está autenticado
      setName(decodeToken(getLocalStorage("infr_token") ?? "")?.name ?? "");
      setEmail(decodeToken(getLocalStorage("infr_token") ?? "")?.sub ?? "");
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

  const uptade = () => {
    if (!formatterName(name)) {
      setIsValidName(false);
    }

    if (!formatterEmail(email)) {
      setIsValidEmail(false);
    }

    if (!formatterPassword(password)) {
      setIsValidPassword(false);
    }

    if (!formatterPassword(repeatPassword)) {
      setIsValidRepeatPassword(false);
    }

    if (
      formatterName(name) &&
      formatterEmail(email) &&
      formatterPassword(password) &&
      formatterPassword(repeatPassword) &&
      password == repeatPassword
    ) {
      setIsModalOpen2(true);
    }
  };

  const confirmUpdate = () => {
    editAdmin(name, email, password).then((response) => {
      setAlertMessage(response.message);
      setIsModalOpen2(false);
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

  const deleteCount = () => {
    setIsModalOpen(true);
  };

  const confirmDeleteCount = () => {
    deleteUser().then((response) => {
      setIsModalOpen(false);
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
        <title>Infra Reporte - Perfil</title>
      </Head>
      <div>
        <ConfirmModal
          isModalOpen={isModalOpen}
          icon={faTrashCan}
          title="Tem certeza que deseja excluir?"
          subtitle="Esta ação nao poderá ser desfeita"
          colorTheme="red"
          titleButton="Excluir"
          onClick={confirmDeleteCount}
          onCancel={() => {
            setIsModalOpen(false);
          }}
        />
        <ConfirmModal
          isModalOpen={isModalOpen2}
          icon={faPenToSquare}
          title="Tem certeza que deseja atualizar?"
          colorTheme="green"
          titleButton="Atualizar"
          onClick={confirmUpdate}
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
          left={true}
        />
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
          left={true}
        />
        <ArrowBack title="Editar" />
        <NabBar isMobileVisible={false} />
        <SideBar originPage={null} />
        <div ref={modalRef} className={styles.profileContainer}>
          <div className={styles.form}>
            <Input
              icon={faUser}
              placeholder="Nome completo"
              type="text"
              invalidText="Nome inválido!"
              isValid={isValidName}
              onChange={(value) => {
                setName(value);
                setIsValidName(formatterName(value));
              }}
              value={name}
            />
            <Input
              icon={faEnvelope}
              placeholder="Email"
              type="text"
              invalidText="Email inválido!"
              isValid={isValidEmail}
              onChange={(value) => {
                setEmail(value);
                setIsValidEmail(formatterEmail(value));
              }}
              value={email}
            />
            <Input
              icon={faLock}
              placeholder="Senha"
              type="password"
              invalidText="Senha inválida!"
              isValid={isValidPassword}
              onChange={(value) => {
                setPassword(value);
                setIsValidPassword(formatterPassword(value));
              }}
              value={password}
            />
            <Input
              icon={faLock}
              placeholder="Confirmar senha"
              type="password"
              invalidText={
                formatterPassword(repeatPassword) && password != repeatPassword
                  ? "Senhas não coincidem!"
                  : "Senha inválida!"
              }
              isValid={isValidRepeatPassword}
              onChange={(value) => {
                setRepeatPassword(value);
                setIsValidRepeatPassword(
                  formatterPassword(value) && value == password
                );
              }}
              value={repeatPassword}
            />
            <Button text="Atualizar" onClick={uptade} />
            <Button
              icon={faTrashCan}
              text="Excluir perfil"
              onClick={deleteCount}
              className={styles.buttonDeleteCount}
            />
          </div>
        </div>
      </div>
    </>
  );
}
