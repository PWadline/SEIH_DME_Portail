import { useState, useEffect, useRef } from 'react';
import './Card.css';

const Card = ({ title, icon: Icon, color, isAccessible, onOpen, onObtain, description }) => {
	const [flipped, setFlipped] = useState(false);
	const cardRef = useRef(null);

	useEffect(() => {
		const handleClickOutside = (e) => {
			if (flipped && cardRef.current && !cardRef.current.contains(e.target)) {
				setFlipped(false);
			}
		};

		document.addEventListener('click', handleClickOutside);
		return () => document.removeEventListener('click', handleClickOutside);
	}, [flipped]);

	return (
		<div ref={cardRef} className="w-72 h-40 card-container" style={{ fontFamily: 'Times New Roman' }}>
			<div className={`card-inner ${flipped ? 'flipped' : ''}`}>

				{/* ✅ Face avant */}
				<div className="card-face px-4 py-3 flex flex-col h-full" style={{ backgroundColor: color, boxShadow: 'inset 6px 6px 15px rgba(255, 255, 255, 0.6), inset -6px -6px 15px rgba(0, 0, 0, 0.4)' }}>
  {/* ✅ Titre */}
  <h2 className="text-white text-[17px] sm:text-[15px] font-bold text-center">{title}</h2>

  {/* ✅ Corps de la carte */}
  <div className="flex-1 flex justify-between items-end mt-2">
    {/* ✅ Icône */}
    <div>{Icon && <Icon size={100} className="text-black" />}</div>

    {/* ✅ Boutons */}
    <div className="flex flex-col gap-2 w-32 pb-1">
      <button
        onClick={() => setFlipped(true)}
        className="w-full py-1 text-white text-sm font-semibold rounded-full transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_4px_10px_rgba(255,255,255,0.6)]"
        style={{
          backgroundColor: color,
          boxShadow: 'inset 4px 4px 10px rgba(255,255,255,0.3), inset -4px -4px 10px rgba(0,0,0,0.4)',
        }}
      >
        En savoir plus
      </button>
      <button
        onClick={() => isAccessible ? onOpen() : onObtain()}
        className="w-full py-1 text-white text-sm font-semibold rounded-full transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_4px_10px_rgba(255,255,255,0.6)]"
        style={{ backgroundColor: isAccessible ? 'rgba(0, 0, 0, 0.2)' : '#00000033' }}
      >
        {isAccessible ? 'Ouvrir' : 'Obtenir'}
      </button>
    </div>
  </div>
</div>


				{/* ✅ Face arrière */}
				<div
					className="card-face card-back flex flex-col justify-center items-center px-4 py-3 text-white text-center text-sm"
					style={{
						backgroundColor: color,
						boxShadow: '0 8px 20px rgba(0, 0, 0, 0.6)'
					}}
					onClick={() => setFlipped(false)}
				>
					<h2 className="text-lg font-bold mb-2">{title}</h2>
					<p>{description}<br />Cliquez pour revenir</p>
				</div>
			</div>
		</div>
	);
};

export default Card;
