import Link from 'next/link';
import styles from './bottomBar.module.scss';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faFileLines, faHome, faTrash } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';

export default function BottomBar(){
    const router = useRouter();

    return (
        <div className={styles.bottomBarContainer}>
            <Link className={`${router.asPath == "/admin" && styles.active}`} href="/admin">
                <FontAwesomeIcon icon={faHome} size='lg'/>
                <p>Início</p>
            </Link>
            <Link className={`${router.asPath == "/admin/bulletin" && styles.active}`} href="/admin/bulletin">
                <FontAwesomeIcon icon={faFileLines} size='lg'/>
                <p>Boletim</p>
            </Link>
            <Link className={`${router.asPath == "/admin/completed" && styles.active}`} href="/admin/completed">
                <FontAwesomeIcon icon={faCircleCheck} size='lg'/>
                <p>Concluídos</p>
            </Link>
            <Link className={`${router.asPath == "/admin/deleted" && styles.active}`} href="/admin/deleted">
                <FontAwesomeIcon icon={faTrash} size='lg'/>
                <p>Excluidos</p>
            </Link>
        </div>
    )
}