import { useEffect, useState } from "react";
import { dictionary } from "./words";
import Modal from "./Modal";

const keyBoardRow1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
const keyBoardRow2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
const keyBoardRow3 = ['Enter', 'z', 'x', 'c', 'v', 'b', 'n', 'm', '⌫'];

const App = () => {
	const [original, setOriginal] = useState('');
	const [words, setWords] = useState<string[][]>(
		Array.from({ length: 6 }, () => Array(5).fill(''))
	);
	const [map, setMap] = useState<number[][]>(
		Array.from({ length: 6 }, () => Array(5).fill(0))
	);
	const [wordSize, setWordSize] = useState(0);
	const [currentIdx, setCurrentIdx] = useState(0);
	const [isOpen, setIsOpen] = useState(false);
	const [win, setWin] = useState(false);

	useEffect(() => {
		const size = dictionary.length - 1;
		const idx = Math.floor(Math.random() * size);
		setOriginal(dictionary[idx]);
	}, []);

	const checkWord = (inputWord: string) => {
		const input = inputWord.split("");
		const main = original.split("");
		const result = Array(5).fill(0); // 0 = unset, 1 = correct, 2 = wrong pos, 3 = not found

		const freq: Record<string, number> = {};

		for (let i = 0; i < 5; i++) {
			freq[main[i]] = (freq[main[i]] || 0) + 1;
		}

		for (let i = 0; i < 5; i++) {
			if (input[i] === main[i]) {
				result[i] = 1;
				freq[input[i]]--;
			}
		}

		for (let i = 0; i < 5; i++) {
			if (result[i] === 0 && freq[input[i]] > 0) {
				result[i] = 2;
				freq[input[i]]--;
			}
		}

		for (let i = 0; i < 5; i++) {
			if (result[i] === 0) result[i] = 3;
		}

		setMap(prev => {
			const newMap = prev.map(row => [...row]);
			newMap[currentIdx] = result;
			return newMap;
		});
	};

	const handleKey = (key: string) => {
		if (/^[a-zA-Z]$/.test(key) && wordSize < 5) {
			setWords(prev => {
				const newWords = prev.map(row => [...row]);
				for (let i = 0; i < 5; i++) {
					if (newWords[currentIdx][i] === '') {
						newWords[currentIdx][i] = key.toLowerCase();
						setWordSize(prev => prev + 1);
						break;
					}
				}
				return newWords;
			})
		}
		else if (key === 'Enter' && wordSize === 5) {
			if (currentIdx >= 6) {
				setIsOpen(true);
				return;
			}
			const guess = words[currentIdx].join('');
			if (guess === original) {
				setWin(true);
				setIsOpen(true);
				return;
			}
			checkWord(guess);
			setWordSize(0);
			setCurrentIdx(prev => prev + 1);
			
			if (currentIdx === 5) {
				setIsOpen(true);
			}
		}
		else if (key === "Backspace" && wordSize > 0) {
			setWords(prev => {
				const newWords = prev.map(row => [...row]);
				for (let i = 4; i >= 0; i--) {
					if (newWords[currentIdx][i] !== "") {
						newWords[currentIdx][i] = "";
						break;
					}
				}
				return newWords;
			});
			setWordSize(prev => prev - 1);
		}
	}

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => handleKey(e.key);
		window.addEventListener('keydown', handleKeyDown);

		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [words, wordSize, currentIdx, original]);

	const handleAgain = () => {
		window.location.reload();
	}

	return (
		<div className="w-[90%] max-w-6xl mx-auto h-screen flex justify-center items-center flex-col ">
			<h1 className="font-semibold text-3xl mb-4">Wordle Game</h1>
			<div className="">
				{
					words.map((item, id1) =>
						<div key={id1} className="flex gap-1 my-1">
							{item.map((char, id2) =>
								<div key={id2} className={`h-15 w-15 bg-gray-200 rounded-md uppercase flex justify-center items-center text-4xl font-bold ${map[id1][id2] === 1 && 'bg-green-500'} ${map[id1][id2] === 2 && 'bg-yellow-500'} ${map[id1][id2] === 3 && 'bg-gray-500'} `}>{char}</div>
							)}
						</div>
					)
				}
			</div>
			<div className="my-6 flex flex-col justify-center items-center gap-2">
				<div className="flex gap-1">
					{
						keyBoardRow1.map(i =>
							<div key={i} onClick={() => handleKey(i)} className="bg-gray-700 h-10 w-8 text-white text-xl rounded-md flex justify-center items-center cursor-pointer">{i}</div>
						)
					}
				</div>
				<div className="flex gap-1">
					{
						keyBoardRow2.map(i =>
							<div key={i} onClick={() => handleKey(i)} className="bg-gray-700 h-10 w-8 text-white text-xl rounded-md flex justify-center items-center cursor-pointer">{i}</div>
						)
					}
				</div>
				<div className="flex gap-1">
					{
						keyBoardRow3.map(i =>
							<div key={i} onClick={() => handleKey(i === '⌫' ? 'Backspace' : i)} className={`bg-gray-700 h-10 ${i === 'Enter' || i === '⌫' ? 'w-fit px-2 text-lg' : 'w-8 text-xl'} text-white rounded-md flex justify-center items-center cursor-pointer`}>{i}</div>
						)
					}
				</div>
			</div>
			<Modal isOpen={isOpen} setIsOpen={setIsOpen}>
				{win ?
					<div className="flex flex-col items-center">
						<h1 className="text-xl font-bold">Congratulations 🎉🎉🎉</h1>
						<p className="my-3">You guessd it right.</p>
						<button onClick={handleAgain} className="bg-green-400 hover:bg-green-500 px-5 py-2 rounded-md">Play again</button>
					</div>
					:
					<div className="flex flex-col items-center">
						<h1 className="text-xl font-bold">Sorry 😔😔😔</h1>
						<p className="my-3">You lose. The word was <span className="font-bold">{original}</span></p>
						<button onClick={handleAgain} className="bg-green-400 hover:bg-green-500 px-5 py-2 rounded-md">Play again</button>
					</div>}
			</Modal>
		</div>
	)
}

export default App