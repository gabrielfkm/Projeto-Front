import styles from "@/styles/admin/callDetails.module.scss";
import { useData } from "@/dataProvider";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import NavBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import Button from "@/components/buttons/button/button";
import { faAdd } from "@fortawesome/free-solid-svg-icons";
import Slide from "@/components/slide/slide";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPaperPlane } from "@fortawesome/free-regular-svg-icons";
import ArrowBack from "@/components/general/arrowBack/arrowBack";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import Modal from "@/components/modals/modal/modal";
import Select from "@/components/forms/select/select";
import SelectInput from "@/components/forms/selectInput/selectInput";
import {
  decodeToken,
  formatDate,
  formatDateString,
  formatterMessage,
  getLocalStorage,
  isAuthAdmin,
  normalize,
  startLoading,
  stopLoading,
} from "@/utils/functions";
import {
  createComment,
  getFloorById,
  getUserById,
} from "../../utils/requesters/requester";
import {
  addCategory,
  addClassification,
  addTeam,
  listFilterOptions,
} from "../../utils/requesters/admin/requester";
import Alert from "@/components/alert/alert";
import {
  AlertType,
  Icomment,
  IcallDetailsType,
  IuserType,
  Iclassification,
} from "@/utils/interfaces";
import {
  getCallById,
  getCommentsByCallId,
  getImageById,
} from "@/utils/requesters/user/requester";

export default function CallDetails() {
  const router = useRouter();
  const modalRef = useRef(null);

  const [data, setData] = useState<IcallDetailsType>();
  const [user, setUser] = useState<IuserType>();
  const [images, setImages] = useState<string[]>([]);
  const [comments, setComments] = useState<Icomment[]>([]);

  const [blockAndFloor, setBlockAndFloor] = useState<string>("");

  const [message, setMessage] = useState("");
  const [isModalOpenMessage, setIsModalOpenMessage] = useState(false);
  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  const [isModalOpenAddClassification, setIsModalOpenAddClassification] =
    useState(false);
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState<Iclassification>();
  const [category, setCategory] = useState<Iclassification>();
  const [newCategory, setNewCategory] = useState<string>("");
  const [team, setTeam] = useState<Iclassification>();
  const [newTeam, setNewTeam] = useState<string>("");

  const [statusList, setStatusList] = useState<Iclassification[]>([]);
  const [priorityList, setPriorityList] = useState<string[]>([]);
  const [categoryList, setCategoryList] = useState<Iclassification[]>([]);
  const [teamList, setTeamList] = useState<Iclassification[]>([]);

  const [isValidPriority, setIsValidPriority] = useState(true);
  const [isValidStatus, setIsValidStatus] = useState(true);
  const [isValidCategory, setIsValidCategory] = useState(true);
  const [isValidNewCategory, setIsValidNewCategory] = useState(true);
  const [isValidTeam, setIsValidTeam] = useState(true);
  const [isValidNewTeam, setIsValidNewTeam] = useState(true);

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !(modalRef.current as any).contains(event.target)) {
      setIsModalOpenMessage(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isAuthAdmin()) {
      const callId = getLocalStorage("infr-call-selected");
      if (callId != null) {
        getData(Number(callId));
      } else {
        router.push("/user");
      }
    } else {
      router.push("/login");
    }
  }, [router]);

  const getData = async (id: number) => {
    startLoading();
    await getCallById(id, true).then(async (res) => {
      if (res.success) {
        setData(res.response);
        const listImages: string[] = [];

        //carregando imagens
        for (let i = 0; i < res.response.imagesID.length; i++) {
          await getImageById(res.response.imagesID[i], true).then(
            (responseImage) => {
              if (responseImage.success) {
                listImages.push(`http://localhost:8080${responseImage.response.path}`);
              } else {
                setAlertError(true);
                setAlertMessage(res.message);
              }
            }
          );
        }
        setImages(listImages);

        //carregando comentários
        await getCommentsByCallId(res.response.callId, true).then(
          (responseComment) => {
            if (responseComment.success) {
              setComments(responseComment.response);
            } else {
              setAlertError(true);
              setAlertMessage(res.message);
            }
          }
        );

        //carregando bloco e andar
        await getFloorById(res.response.floor.id, true).then(
          (responseFloor) => {
            if (responseFloor.success) {
              setBlockAndFloor(
                `${responseFloor.response.building.name} ${responseFloor.response.name}`
              );
            } else {
              setAlertError(true);
              setAlertMessage(res.message);
            }
          }
        );

        //carregando usuário
        await getUserById(res.response.userID, true).then((responseFloor) => {
          if (responseFloor.success) {
            setUser(responseFloor.response);
          } else {
            setAlertError(true);
            setAlertMessage(res.message);
          }
        });

        stopLoading();
      } else {
        stopLoading();
        setAlertError(true);
        setAlertMessage(res.message);
      }
    });
  };

  useEffect(() => {
    listFilterOptions().then((response) => {
      if (response.success) {
        setStatusList([...response.filters.status]);
        setPriorityList(response.filters.priority);
        setCategoryList([
          ...response.filters.category,
          { id: 0, name: "Adicionar nova categoria" },
        ]);
        setTeamList([
          ...response.filters.team,
          { id: 0, name: "Adicionar nova equipe responsável" },
        ]);
      } else {
        setAlertError(true);
        setAlertMessage("Erro ao capturar filtros");
      }
    });
  }, []);

  const addClassifications = () => {
    setIsModalOpenAddClassification(true);
  };

  const saveAddClassifications = () => {
    if (priority == "") {
      setIsValidPriority(false);
    }
    if (status == undefined) {
      setIsValidStatus(false);
    }
    if (category == undefined) {
      setIsValidCategory(false);
    }
    if (
      category != undefined &&
      category.name.toLowerCase().includes("adicionar nov") &&
      newCategory == undefined
    ) {
      setIsValidNewCategory(false);
    }
    if (team == undefined) {
      setIsValidTeam(false);
    }
    if (
      team != undefined &&
      team.name.toLowerCase().includes("adicionar nov") &&
      newTeam == undefined
    ) {
      setIsValidNewTeam(false);
    }

    if (
      priority != "" &&
      status != undefined &&
      ((category != undefined &&
        !category.name.toLowerCase().includes("adicionar nov")) ||
        (category != undefined &&
          category.name.toLowerCase().includes("adicionar nov") &&
          newCategory != "")) &&
      ((team != undefined &&
        !team.name.toLowerCase().includes("adicionar nov")) ||
        (newTeam != "" &&
          team != undefined &&
          team.name.toLowerCase().includes("adicionar nov")))
    ) {
      confirmSaveAddClassifications();
    }
  };

  const confirmSaveAddClassifications = async () => {
    if (data?.callId) {
      let categoryCreated = null;
      let teamCreated = null;

      //cadastrar categoria
      if (newCategory != "") {
        categoryCreated = await addCategory(newCategory);
      }

      //cadastrar equipe
      if (newTeam != "") {
        teamCreated = await addTeam(newTeam);
      }

      if (newCategory != "" && categoryCreated.id == undefined) {
        setAlertError(true);
        setAlertMessage("Erro ao criar categoria");
      } else if (newTeam != "" && teamCreated.id == undefined) {
        setAlertError(true);
        setAlertMessage("Erro ao criar equipe responsável");
      } else {
        addClassification(
          data?.callId,
          priority,
          status!.id,
          newCategory != "" ? categoryCreated.id : category!.id,
          newTeam != "" ? teamCreated.id : team!.id
        ).then((response) => {
          setIsModalOpenAddClassification(false);
          if (response.success) {
            setAlertSuccess(true);
            setAlertMessage(response.message);
          } else {
            setAlertError(true);
            setAlertMessage("Erro ao adicionar classificação");
          }
        });
      }
    }
  };

  const sendMessage = () => {
    if (message != "" && formatterMessage(message)) {
      setIsModalOpenMessage(true);
    }
  };
  const confirmSendMessage = () => {
    if (data?.callId) {
      setIsModalOpenMessage(false);
      createComment(data?.callId, message).then((response) => {
        if (response.success) {
          setAlertError(false);
          setMessage("");
          setComments([...comments, response.response]);
        } else {
          setAlertError(true);
          setAlertMessage("Erro ao enviar mensagem!");
        }
      });
    }
  };

  return (
    <>
      <ConfirmModal
        isModalOpen={isModalOpenMessage}
        icon={faPaperPlane}
        title="Tem certeza que deseja enviar?"
        colorTheme="green"
        titleButton="Sim"
        onClick={confirmSendMessage}
        onCancel={() => {
          setIsModalOpenMessage(false);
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
      <Alert
        isShow={alertSuccess}
        text={alertMessage}
        type={AlertType.success}
        onClose={() => {
          setAlertSuccess(false);
        }}
      />
      <Modal
        isShow={isModalOpenAddClassification}
        closeFilter={() => {
          setIsModalOpenAddClassification(false);
        }}
        title="Adicionar classificação"
        body={[
          <Select
            key={0}
            defaltText="Ordem de prioridade"
            isValid={isValidPriority}
            values={priorityList}
            selectedValue={priority}
            onChange={(value) => {
              setIsValidPriority(true);
              setPriority(value);
            }}
          />,
          <Select
            key={1}
            defaltText="Status"
            isValid={isValidStatus}
            values={statusList.map((item) => item.name)}
            selectedValue={status != undefined ? status.name : ""}
            onChange={(value) => {
              setIsValidStatus(true);

              const selectedStatus = statusList.find(
                (item) => item.name === value
              );

              if (selectedStatus) {
                setStatus(selectedStatus);
              }
            }}
          />,
          <SelectInput
            key={2}
            defaltText="Categoria de serviço"
            isValid={isValidCategory}
            values={categoryList.map((item) => item.name)}
            selectedValue={category != undefined ? category.name : ""}
            onChange={(value) => {
              setIsValidCategory(true);
              const selectedCategory = categoryList.find(
                (item) => item.name === value
              );

              if (selectedCategory) {
                setCategory(selectedCategory);
              }
            }}
            inputDefaltText="Adicionar categoria"
            inputValue={newCategory}
            inputOnChange={(value) => {
              if (value != "") {
                setIsValidNewCategory(true);
              } else {
                setIsValidNewCategory(false);
              }
              setNewCategory(value);
            }}
            isValidInput={isValidNewCategory}
          />,
          <SelectInput
            key={3}
            defaltText="Equipe responsável"
            isValid={isValidTeam}
            values={teamList.map((item) => item.name)}
            selectedValue={team != undefined ? team.name : ""}
            onChange={(value) => {
              setIsValidTeam(true);
              const selectedTeam = teamList.find(
                (item) => item.name === value
              );

              if (selectedTeam) {
                setTeam(selectedTeam);
              }
            }}
            inputDefaltText="Adicionar equipe responsável"
            inputValue={newTeam}
            inputOnChange={(value) => {
              if (value != "") {
                setIsValidNewTeam(true);
              } else {
                setIsValidNewTeam(false);
              }
              setNewTeam(value);
            }}
            isValidInput={isValidNewTeam}
          />,
        ]}
        buttonText1="Adicionar"
        buttonAction1={saveAddClassifications}
      />
      <ArrowBack
        title=""
        actions={
          <div>
            <Button
              icon={faAdd}
              text="Adicionar classificações"
              onClick={addClassifications}
            />
          </div>
        }
      />
      <NavBar isMobileVisible={false} />
      <SideBar originPage={"admin"} />
      {data && user && (
        <div ref={modalRef} className={styles.callDatails}>
          <div className={styles.userContainer}>
            <div className={styles.callUser}>
              <div className={styles.userNotHasImage}>
                {normalize(user.name.split(" ")[0][0]) +
                  normalize(user.name.split(" ")[1][0])}
              </div>
              <div>
                <h6>{user.name}</h6>
                <p>Postado em {formatDate(data.dateTime)}</p>
              </div>
            </div>
            <Button
              icon={faAdd}
              text="Adicionar classificações"
              onClick={addClassifications}
              className={styles.buttonWeb}
            />
          </div>
          <div className={styles.data}>
            <h6 className={styles.title}>{data.title}</h6>
            <p className={styles.description}>{data.description}</p>
            <p className={styles.address}>{blockAndFloor}</p>
          </div>
          <div className={styles.slideAndMessages}>
            <Slide images={images} />
            <div className={styles.callCommentContainer}>
              <div className={styles.messages}>
                {comments.map((comment, index) => {
                  const isUser: boolean =
                    comment.userId !==
                    decodeToken(getLocalStorage("infr_token") ?? "")?.id;

                  return (
                    <div className={styles.callComment} key={index}>
                      <div className={styles.callUserComment}>
                        {isUser ? (
                          <div className={styles.userNotHasImageComment}>
                            {normalize(user.name?.split(" ")[0][0] ?? "") +
                              normalize(user.name?.split(" ")[1][0] ?? "")}
                          </div>
                        ) : (
                          <div className={styles.userNotHasImageComment}>
                            CI
                          </div>
                        )}
                        <div>
                          <h6>
                            {isUser
                              ? user.name
                              : "Coordenadoria de infraestrutura"}
                          </h6>
                          <p>{formatDateString(comment.dateTime)}</p>
                        </div>
                      </div>
                      <p>{comment.message}</p>
                    </div>
                  );
                })}

                {comments.length == 0 && (
                  <div className={styles.notHasComment}>
                    <p>Nenhum comentário ainda!</p>
                  </div>
                )}
              </div>
              <div className={styles.inputContainer}>
                <input
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                  }}
                  maxLength={255}
                  placeholder="Adicionar comentário ao reporte"
                />
                <FontAwesomeIcon onClick={sendMessage} icon={faPaperPlane} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
