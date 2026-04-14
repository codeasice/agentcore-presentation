import { useState, useEffect } from 'preact/hooks';

const TRIGGER_KEY = '`';
const IMAGE_SRC = "./i_dont_know.gif";

export function ImageOverlay() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onDown = (e) => {
            if (e.key === TRIGGER_KEY && !e.repeat) setVisible(true);
        };
        const onUp = (e) => {
            if (e.key === TRIGGER_KEY) setVisible(false);
        };
        window.addEventListener('keydown', onDown);
        window.addEventListener('keyup', onUp);
        return () => {
            window.removeEventListener('keydown', onDown);
            window.removeEventListener('keyup', onUp);
        };
    }, []);

    if (!visible) return null;

    return (
        <div style={styles.backdrop}>
            <img src={IMAGE_SRC} alt="" style={styles.image} />
        </div>
    );
}

const styles = {
    backdrop: {
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.75)',
        pointerEvents: 'none',
    },
    image: {
        width: '90%',
        height: '90%',
        objectFit: 'contain',
        borderRadius: '8px',
    },
};
