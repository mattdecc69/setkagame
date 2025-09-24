import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Timer, RotateCcw, Play, Quote } from 'lucide-react'
import './App.css'

function App() {
  const [gameState, setGameState] = useState('menu') // 'menu', 'playing', 'finished'
  const [difficulty, setDifficulty] = useState('easy')
  const [numbers, setNumbers] = useState([])
  const [currentNumber, setCurrentNumber] = useState(0)
  const [startTime, setStartTime] = useState(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [errors, setErrors] = useState(0)
  const [completedNumbers, setCompletedNumbers] = useState(new Set())
  const [decadeTimes, setDecadeTimes] = useState([]) // Czasy dla każdej dziesiątki
  const [motivationalQuote, setMotivationalQuote] = useState(null)

  // Lista cytatów motywacyjnych
  const quotes = [
    { text: "Nie ma znaczenia, jak wolno idziesz, o ile się nie zatrzymujesz.", author: "Konfucjusz" },
    { text: "Przegrywałem raz za razem przez całe życie. I właśnie dlatego odniosłem sukces.", author: "Michael Jordan" },
    { text: "Ludzie sukcesu idą naprzód. Popełniają błędy, ale się nie poddają.", author: "Conrad Hilton" },
    { text: "Energia i wytrwałość podbijają wszystko.", author: "Benjamin Franklin" },
    { text: "Droga do sukcesu to podejmowanie ogromnych, zdecydowanych działań.", author: "Tony Robbins" },
    { text: "Możesz napotkać wiele porażek, ale nie możesz dać się pokonać.", author: "Maya Angelou" },
    { text: "Sukces to to, jak wysoko się odbijesz, gdy upadniesz na samo dno.", author: "George S. Patton" },
    { text: "Zawsze wydaje się niemożliwe, dopóki nie zostanie zrobione.", author: "Nelson Mandela" },
    { text: "Odwaga nie zawsze ryczy. Czasem odwaga to cichy głos na końcu dnia mówiący: 'Spróbuję jutro jeszcze raz'.", author: "Mary Anne Radmacher" },
    { text: "Sukces to suma małych wysiłków, powtarzanych dzień po dniu.", author: "Robert Collier" },
    { text: "Nigdy się nie wstydź! Niektórzy będą to trzymać przeciwko tobie, ale nie są warci twojej uwagi.", author: "J. K. Rowling" },
    { text: "Musisz marzyć, zanim twoje marzenia się spełnią.", author: "A. P. J. Abdul Kalam" },
    { text: "Nie rezygnuj ze swoich marzeń, bo one zrezygnują z ciebie.", author: "John Wooden" },
    { text: "Nigdy nie przestawaj walczyć, dopóki nie dotrzesz do swojego przeznaczonego miejsca — czyli do unikalnego siebie.", author: "A. P. J. Abdul Kalam" },
    { text: "Upadnij siedem razy i powstań osiem.", author: "Przysłowie japońskie" },
    { text: "Kiedy dojdziesz do końca liny, zawiąż supeł i trzymaj się.", author: "Franklin D. Roosevelt" },
    { text: "Porażka przytrafiała mi się raz za razem, i właśnie dlatego odniosłem sukces.", author: "Michael Jordan" },
    { text: "Najlepsza droga wyjścia to zawsze iść przez.", author: "Robert Frost" },
    { text: "Większość ważnych rzeczy na świecie została osiągnięta przez ludzi, którzy próbowali dalej, gdy wydawało się, że nie ma już żadnej nadziei.", author: "Dale Carnegie" },
    { text: "Powstań, przebudź się i nie zatrzymuj, dopóki nie osiągniesz celu.", author: "Swami Vivekananda" },
    { text: "Nigdy nie rezygnuj z marzeń tylko dlatego, że ich spełnienie wymaga czasu. Czas i tak upłynie.", author: "Earl Nightingale" },
    { text: "Marzenia nie działają, dopóki ty nie działasz.", author: "John C. Maxwell" },
    { text: "Koncentracja to sekret siły.", author: "Ralph Waldo Emerson" },
    { text: "Ludzie są tak szczęśliwi, jak postanawiają być.", author: "Abraham Lincoln" },
    { text: "Wytrwałość nie jest długim biegiem, to wiele krótkich biegów jeden po drugim.", author: "Walter Elliot" },
    { text: "Sukces to nie klucz do szczęścia. Szczęście jest kluczem do sukcesu.", author: "Albert Schweitzer" },
    { text: "Nie musisz być wielki, by zacząć, ale musisz zacząć, by być wielki.", author: "Zig Ziglar" },
    { text: "Najlepszy czas na działanie to teraz.", author: "Mark Fisher" },
    { text: "Nie pozwól, aby strach przed porażką powstrzymał cię przed grą.", author: "Babe Ruth" },
    { text: "Każdy mistrz kiedyś był amatorem, który nie zrezygnował.", author: "Robin Sharma" },
    { text: "Największe marzenia rodzą największe sukcesy.", author: "Norman Vincent Peale" },
    { text: "Wszystko, co możesz sobie wyobrazić, jest realne.", author: "Pablo Picasso" },
    { text: "Dyscyplina jest mostem między celami a osiągnięciami.", author: "Jim Rohn" }
  ]

  // Generowanie uporządkowanych pozycji z pomieszanymi cyframi
  const generateNumbers = useCallback(() => {
    // Tworzymy tablicę wartości 0-99
    const values = Array.from({ length: 100 }, (_, i) => i)
    
    // W trybie trudnym nie tasujemy wartości na początku - będą tasowane po każdym kliknięciu
    if (difficulty !== 'hard') {
      // Fisher-Yates shuffle dla wartości
      for (let i = values.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[values[i], values[j]] = [values[j], values[i]]
      }
    }
    
    const nums = []
    for (let i = 0; i < 100; i++) {
      const row = Math.floor(i / 10)
      const col = i % 10
      nums.push({
        value: values[i],
        id: i,
        row: row,
        col: col
      })
    }
    
    return nums
  }, [difficulty])

  // Przetasowanie tylko wartości (zachowując pozycje)
  const shuffleValues = useCallback(() => {
    const newNumbers = [...numbers]
    const values = newNumbers.map(n => n.value)
    
    // Fisher-Yates shuffle
    for (let i = values.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[values[i], values[j]] = [values[j], values[i]]
    }
    
    newNumbers.forEach((num, index) => {
      num.value = values[index]
    })
    
    return newNumbers
  }, [numbers])

  // Losowanie cytatu motywacyjnego
  const getRandomQuote = () => {
    const randomIndex = Math.floor(Math.random() * quotes.length)
    return quotes[randomIndex]
  }

  // Rozpoczęcie gry
  const startGame = (selectedDifficulty) => {
    setDifficulty(selectedDifficulty)
    setCurrentNumber(0)
    const now = Date.now()
    setStartTime(now)
    setElapsedTime(0)
    setErrors(0)
    setCompletedNumbers(new Set())
    setDecadeTimes([])
    setMotivationalQuote(null)
    setGameState('playing')
  }

  // Generowanie liczb po ustawieniu poziomu trudności
  useEffect(() => {
    if (gameState === 'playing') {
      setNumbers(generateNumbers())
    }
  }, [gameState, generateNumbers])

  // Reset gry
  const resetGame = () => {
    setGameState('menu')
    setCurrentNumber(0)
    setStartTime(null)
    setElapsedTime(0)
    setErrors(0)
    setCompletedNumbers(new Set())
    setDecadeTimes([])
    setMotivationalQuote(null)
  }

  // Timer
  useEffect(() => {
    let interval
    if (gameState === 'playing' && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Date.now() - startTime)
      }, 10)
    }
    return () => clearInterval(interval)
  }, [gameState, startTime])

  // Obsługa kliknięcia liczby
  const handleNumberClick = (clickedNumber) => {
    if (clickedNumber === currentNumber) {
      const now = Date.now()
      const newCompleted = new Set(completedNumbers)
      newCompleted.add(currentNumber)
      setCompletedNumbers(newCompleted)
      
      // Zapisz czas dla każdej dziesiątki (czas potrzebny na ukończenie tej dziesiątki)
      if ((currentNumber + 1) % 10 === 0) {
        const currentElapsed = now - startTime
        const previousTime = decadeTimes.length > 0 ? decadeTimes[decadeTimes.length - 1].cumulativeTime : 0
        const decadeTime = currentElapsed - previousTime
        
        setDecadeTimes(prev => [...prev, {
          decade: Math.floor(currentNumber / 10) + 1,
          time: decadeTime,
          cumulativeTime: currentElapsed
        }])
      }
      
      if (currentNumber === 99) {
        // Gra zakończona - losuj cytat motywacyjny
        setMotivationalQuote(getRandomQuote())
        setGameState('finished')
      } else {
        setCurrentNumber(currentNumber + 1)
        
        // W trybie trudnym - przetasuj wartości liczb
        if (difficulty === 'hard') {
          setNumbers(shuffleValues())
        }
      }
    } else {
      setErrors(errors + 1)
    }
  }

  // Formatowanie czasu w formacie minuty:sekundy
  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  // Sprawdzenie czy liczba jest ukończona
  const isNumberCompleted = (num) => {
    return completedNumbers.has(num)
  }

  // Sprawdzenie czy liczba powinna być podświetlona
  const shouldHighlight = (num) => {
    if (difficulty === 'easy') {
      return isNumberCompleted(num)
    }
    return false
  }

  useEffect(() => {
    if (gameState === 'finished') {
      setMotivationalQuote(getRandomQuote());
    }
  }, [gameState]);

  if (gameState === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold text-gray-800 mb-2">
              Setka Game
            </CardTitle>
            <CardDescription className="text-lg text-gray-600">
              Ćwiczenie koncentracji uwagi - zaznaczaj liczby od 00 do 99 w kolejności
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4">
              <Button 
                onClick={() => startGame('easy')} 
                className="h-16 text-lg"
                variant="default"
              >
                <Play className="mr-2 h-5 w-5" />
                Poziom łatwy
              </Button>
              <p className="text-sm text-gray-600 px-4">
                Prawidłowo zaznaczone liczby zostają podświetlone na czarno
              </p>
              
              <Button 
                onClick={() => startGame('medium')} 
                className="h-16 text-lg"
                variant="secondary"
              >
                <Play className="mr-2 h-5 w-5" />
                Poziom średni
              </Button>
              <p className="text-sm text-gray-600 px-4">
                Prawidłowo zaznaczone liczby nie zostają podświetlone
              </p>
              
              <Button 
                onClick={() => startGame('hard')} 
                className="h-16 text-lg"
                variant="destructive"
              >
                <Play className="mr-2 h-5 w-5" />
                Poziom trudny
              </Button>
              <p className="text-sm text-gray-600 px-4">
                Po każdym zaznaczeniu wszystkie liczby są losowo układane
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-4xl">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold text-green-800 mb-2">
              Gratulacje!
            </CardTitle>
            <CardDescription className="text-lg text-gray-600">
              Ukończyłeś ćwiczenie Setka Game
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-800">{formatTime(elapsedTime)}</div>
                <div className="text-sm text-gray-600">Całkowity czas</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">{errors}</div>
                <div className="text-sm text-gray-600">Błędy</div>
              </div>
            </div>
            
            {decadeTimes.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Czasy dla poszczególnych dziesiątek:</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {decadeTimes.map((decade, index) => (
                    <Badge key={index} variant="outline" className="text-center p-2">
                      <div className="text-xs font-semibold">
                        {(index * 10).toString().padStart(2, '0')}-{(index * 10 + 9).toString().padStart(2, '0')}
                      </div>
                      <div className="text-sm">
                        {formatTime(decade.time)}
                      </div>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {motivationalQuote && (
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                <div className="flex items-start">
                  <Quote className="h-6 w-6 text-blue-400 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-gray-800 italic text-lg leading-relaxed mb-2">
                      „{motivationalQuote.text}"
                    </p>
                    <p className="text-gray-600 text-sm font-medium">
                      — {motivationalQuote.author}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <Button onClick={resetGame} className="w-full h-12 text-lg">
              <RotateCcw className="mr-2 h-5 w-5" />
              Zagraj ponownie
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex flex-col">
      {/* Panel informacyjny - responsywny */}
      <div className="w-full p-2 bg-white/90 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-sm">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <Badge variant="outline" className="px-2 py-1">
                Szukaj: {currentNumber.toString().padStart(2, '0')}
              </Badge>
              <div className="flex items-center space-x-1">
                <Timer className="h-3 w-3" />
                <span className="font-mono text-xs">{formatTime(elapsedTime)}</span>
              </div>
              <Badge variant="destructive" className="px-2 py-1 text-xs">
                Błędy: {errors}
              </Badge>
            </div>
            <Button onClick={resetGame} variant="outline" size="sm" className="h-6 w-6 p-0">
              <RotateCcw className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Plansza z liczbami - responsywna */}
      <div className="flex-1 flex items-center justify-center p-2 sm:p-4">
        <div className="bg-white/50 backdrop-blur-sm rounded-lg border-2 border-gray-200 p-2 sm:p-4 w-full max-w-2xl">
          <div className="grid grid-cols-10 gap-1 sm:gap-2">
            {numbers.map((num) => (
              <button
                key={num.id}
                onClick={() => handleNumberClick(num.value)}
                className={`aspect-square w-full min-w-0 rounded-lg border-2 font-bold text-xs sm:text-sm transition-all duration-200 hover:scale-110 ${
                  shouldHighlight(num.value)
                    ? 'bg-gray-800 text-white border-gray-800'
                    : 'bg-white text-gray-800 border-gray-300 hover:border-blue-500 hover:bg-blue-50'
                }`}
                style={{
                  gridRow: num.row + 1,
                  gridColumn: num.col + 1
                }}
              >
                {num.value.toString().padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
