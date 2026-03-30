//nav selectors
const mobileNav = document.querySelector('.mobile')
const hamburgerBtn = document.querySelector('.hamburger')
const navList = document.querySelector('.nav-list')
const navListItems = document.querySelectorAll('.mobile .nav-list .mobile-li-item')
const nav = document.querySelector('.navbar')
//view selector
const viewSelectors = document.querySelectorAll('.view-select')
const monthCalendar = document.querySelector('.month-calendar')
const weekCalendar = document.querySelector('.week-calendar')
// const dayCalendar = document.querySelector('.day-calendar')
//calendar grid
const calendarGrid = document.querySelector('.month-calendar__day-list')
const weekCalendarGrid = document.querySelector('.week-calendar__day-list')
const dayHeaders = {
	mon: document.querySelectorAll('.mon'),
	tue: document.querySelectorAll('.tue'),
	wed: document.querySelectorAll('.wed'),
	thu: document.querySelectorAll('.thu'),
	fri: document.querySelectorAll('.fri'),
	sat: document.querySelectorAll('.sat'),
	sun: document.querySelectorAll('.sun'),
}
//event creation
const createEventBtns = document.querySelectorAll('.add-event')
const addEventForm = document.querySelector('.add-event-form')
const closeFormBtn = document.querySelector('.close-form')
const deleteEventBtn = document.querySelector('.delete-btn')
const startSelect = document.getElementById('start-select')
const endSelect = document.getElementById('end-select')
const eventFormTitle = document.getElementById('event-form-title')
const eventDate = document.getElementById('date')
const colorSelect = document.getElementById('color-select')
const teamOneInput = document.getElementById('team-one-name')
const teamTwoInput = document.getElementById('team-two-name')
const eventNoteTextarea = document.getElementById('event-note-textarea')
//date handling
const todayBtns = document.querySelectorAll('.today-btn')
const previousBtns = document.querySelectorAll('.previous-btn')
const forwardBtns = document.querySelectorAll('.forward-btn')
const navDateElements = document.querySelectorAll('.nav-date')

let currentViewDate = new Date()
let calendarInterval
let currentEditingEventId = null

//mobile nav

const showNavList = () => {
	let animationDelay = 0
	hamburgerBtn.classList.toggle('is-active')
	navList.classList.toggle('show-items')
	navList.classList.toggle('mobile-hide')
	document.body.classList.toggle('no-scroll')
}

//calendar view

let viewValue = 'Month'

const changeCalendarView = event => {
	viewValue = event.target.value
	viewSelectors.forEach(selector => {
		selector.value = viewValue
	})
	if (viewValue === 'Month') {
		monthCalendar.classList.remove('inactive')
		weekCalendar.classList.add('inactive')
		// dayCalendar.classList.add('inactive')
	} else if (viewValue === 'Week') {
		monthCalendar.classList.add('inactive')
		weekCalendar.classList.remove('inactive')
		// dayCalendar.classList.add('inactive')
	} else {
		monthCalendar.classList.add('inactive')
		weekCalendar.classList.add('inactive')
		// dayCalendar.classList.remove('inactive')
	}
	if (navList.classList.contains('show-items')) {
		showNavList()
	}
	updateCalendarView()
}

//populate calendar

const getEventsFromStorage = () => {
	const data = localStorage.getItem('events')
	return data ? JSON.parse(data) : []
}

const renderCalendar = viewDate => {
	const events = getEventsFromStorage()
	let activeGrid
	if (viewValue === 'Month') {
		activeGrid = calendarGrid
	} else if (viewValue === 'Week') {
		activeGrid = weekCalendarGrid
	}
	activeGrid.innerHTML = ''

	let startDate = new Date(viewDate)
	if (viewValue === 'Month') {
		const firstDayOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1)
		let startDayOffset = firstDayOfMonth.getDay() - 1
		if (startDayOffset === -1) {
			startDayOffset = 6
		}
		startDate = new Date(firstDayOfMonth)
		startDate.setDate(firstDayOfMonth.getDate() - startDayOffset)
	} else if (viewValue === 'Week') {
		let dayOfWeek = viewDate.getDay()
		let startDayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1
		startDate.setDate(viewDate.getDate() - startDayOffset)
	}

	let daysToRender

	if (viewValue === 'Month') {
		daysToRender = 42
	} else if (viewValue === 'Week') {
		daysToRender = 7
	}

	for (let i = 0; i < daysToRender; i++) {
		const currentDate = new Date(startDate)
		currentDate.setDate(startDate.getDate() + i)

		const year = currentDate.getFullYear()
		const month = (currentDate.getMonth() + 1).toString().padStart(2, '0')
		const day = currentDate.getDate().toString().padStart(2, '0')
		const dateString = `${year}-${month}-${day}`

		const dayElement = document.createElement('div')
		if (viewValue === 'Month') {
			dayElement.classList.add('month-calendar__day')
		} else if (viewValue === 'Week') {
			dayElement.classList.add('week-calendar__day')
		}
		//switch to week view if clicked on day number
		const dayBtn = document.createElement('button')
		dayBtn.classList.add('day-number')
		dayBtn.textContent = currentDate.getDate()
		const today = new Date()
		if (currentDate.toDateString() === today.toDateString()) {
			dayBtn.classList.add('today-marker')
		}
		if (viewValue === 'Month') {
			dayBtn.addEventListener('click', e => {
				e.stopPropagation()
				currentViewDate = new Date(currentDate)
				viewValue = 'Week'
				if (viewSelectors) viewSelectors.value = 'Week'
				updateCalendarView()
			})
		}
		dayElement.appendChild(dayBtn)

		let targetContainer = dayElement

		if (viewValue === 'Week') {
			const hoursContainer = document.createElement('div')
			hoursContainer.classList.add('hours-container')
			for (let j = 0; j < 96; j++) {
				const hour = document.createElement('div')
				hour.classList.add('hour')
				hour.style.gridRowStart = j + 1

				const h = Math.floor(j / 4)
					.toString()
					.padStart(2, '0')
				const m = ((j % 4) * 15).toString().padStart(2, '0')
				const clickedTime = `${h}:${m}`

				const clickedDate = dateString

				hour.addEventListener('click', e => {
					e.stopPropagation()
					openFormWithData(clickedDate, clickedTime)
				})

				hoursContainer.appendChild(hour)
			}
			const hoursGrid = document.createElement('div')
			hoursGrid.classList.add('hours-grid')
			for (let l = 0; l < 24; l++) {
				const marker = document.createElement('div')
				marker.classList.add('hour-marker')
				const hourLabel = `${l.toString().padStart(2, '0')}:00`
				marker.setAttribute('data-hour', hourLabel)
				hoursGrid.appendChild(marker)
			}
			dayElement.appendChild(hoursContainer)
			targetContainer = hoursContainer
			hoursContainer.appendChild(hoursGrid)

			//adding line indicating current time
			const today = new Date()
			if (currentDate.toDateString() === today.toDateString()) {
				const timeIndicator = document.createElement('div')
				timeIndicator.classList.add('current-time-indicator')

				const minutesSinceMidnight = today.getHours() * 60 + today.getMinutes()

				const dailyPercent = (minutesSinceMidnight / 1440) * 100

				timeIndicator.style.position = 'absolute'
				timeIndicator.style.top = `${dailyPercent}%`
				timeIndicator.style.left = '0'
				timeIndicator.style.width = '100%'

				hoursContainer.appendChild(timeIndicator)
			}
		} else if (viewValue === 'Month') {
			const eventContainer = document.createElement('div')
			eventContainer.classList.add('events-container')
			dayElement.appendChild(eventContainer)
			targetContainer = eventContainer

			dayElement.addEventListener('click', e => {
				e.stopPropagation()
				const isEventClick = e.target.closest('.event-item')
				if (!isEventClick) {
					openFormWithDateOnly(dateString)
				}
			})
		}

		//checking if events match date produced
		const dateKey = currentDate.toISOString().split('T')[0]

		const daysEvents = events.filter(event => {
			return event.date === dateString
		})

		if (daysEvents.length > 0) {
			daysEvents.forEach(event => {
				const eventDiv = document.createElement('div')
				eventDiv.addEventListener('click', e => {
					e.stopPropagation()
					openEditForm(event)
				})

				const isWeek = viewValue === 'Week'
				eventDiv.classList.add(isWeek ? 'event-item-week' : 'event-item')
				eventDiv.style.backgroundColor = event.color
				if (event.color === '#fd9000') {
					eventDiv.style.color = 'black'
				}
				eventDiv.textContent = `${event.startTime} ${event.title}`

				if (isWeek) {
					const timeToRow = timeStr => {
						if (!timeStr) return null
						const [hrs, mins] = timeStr.split(':').map(Number)
						let result = hrs * 4 + Math.floor(mins / 15) + 1
						return result
					}

					let rowStart = timeToRow(event.startTime)
					let rowEnd = timeToRow(event.endTime)

					if (!rowStart && rowEnd) {
						rowStart = Math.max(1, rowEnd - 4)
					} else if (rowStart && !rowEnd) {
						rowEnd = Math.min(97, rowStart + 4)
					} else if (!rowStart && !rowEnd) {
						rowStart = 33
						rowEnd = 37
					}

					if (rowStart >= rowEnd) {
						rowEnd = rowStart + 1
					}

					eventDiv.style.gridRowStart = rowStart
					eventDiv.style.gridRowEnd = rowEnd
					eventDiv.style.gridColumn = '1'
				}
				targetContainer.appendChild(eventDiv)
			})
		}
		if (currentDate.getMonth() !== viewDate.getMonth()) {
			dayElement.classList.add('not-current-month')
		}
		activeGrid.appendChild(dayElement)
	}
}

//render short day names for small screens

const smallWeekDays = () => {
	const isSmallScreen = window.innerWidth < 576
	const dayMapping = [
		{ selector: '.mon', short: 'Mon', long: 'Monday' },
		{ selector: '.tue', short: 'Tue', long: 'Tuesday' },
		{ selector: '.wed', short: 'Wed', long: 'Wednesday' },
		{ selector: '.thu', short: 'Thu', long: 'Thursday' },
		{ selector: '.fri', short: 'Fri', long: 'Friday' },
		{ selector: '.sat', short: 'Sat', long: 'Saturday' },
		{ selector: '.sun', short: 'Sun', long: 'Sunday' },
	]
	dayMapping.forEach(day => {
		const elements = document.querySelectorAll(day.selector)
		elements.forEach(el => {
			el.textContent = isSmallScreen ? day.short : day.long
		})
	})
}

const updateCalendarView = () => {
	renderCalendar(currentViewDate)
	const dateFormatter = new Intl.DateTimeFormat('en-GB', {
		month: 'long',
		year: 'numeric',
	})
	const formattedDate = dateFormatter.format(currentViewDate)
	navDateElements.forEach(element => {
		element.textContent = formattedDate
	})
	if (viewValue !== 'Month') {
		startLiveUpdate()

		const getMon = d => {
			const date = new Date(d)
			const day = date.getDay()
			const offset = day === 0 ? 6 : day - 1
			date.setDate(date.getDate() - offset)
			return date.toDateString()
		}
		if (getMon(currentViewDate) === getMon(new Date())) {
			setTimeout(scrollToCurrentTime, 0)
		}
	} else {
		clearInterval(calendarInterval)
	}
}

const mapsCalendar = offset => {
	if (viewValue === 'Month') {
		currentViewDate.setDate(1)
		currentViewDate.setMonth(currentViewDate.getMonth() + offset)
	} else if (viewValue === 'Week') {
		currentViewDate.setDate(currentViewDate.getDate() + offset * 7)
	}
	updateCalendarView()
}

//current time function

const scrollToCurrentTime = () => {
	const weekGrid = document.querySelector('.week-calendar__day-list')
	const firstHoursContainer = document.querySelector('.hours-container')

	if (!weekGrid || !firstHoursContainer || viewValue === 'Month') {
		return
	}

	setTimeout(() => {
		const now = new Date()
		const currentHour = now.getHours()
		const currentMinutes = now.getMinutes()

		const totalHeight = firstHoursContainer.offsetHeight
		const hourHeight = totalHeight / 24
		const scrollPosition = currentHour * hourHeight + (currentMinutes / 60) * hourHeight
		const gridTop = weekGrid.getBoundingClientRect().top + window.pageYOffset
		window.scrollTo({
			top: gridTop + scrollPosition - 150,
			behavior: 'smooth',
		})
	}, 100)
}

//update time each minute

const startLiveUpdate = () => {
	clearInterval(calendarInterval)

	calendarInterval = setInterval(() => {
		const now = new Date()

		if (viewValue !== 'Month') {
			renderCalendar(currentViewDate)
		}
	}, 60000)
}

//add event form

const toggleEventForm = () => {
	addEventForm.classList.toggle('form-visible')
}

const closeEventForm = () => {
	addEventForm.classList.remove('form-visible')
}

//dynamic hour selection

const populateTimes = selectElement => {
	for (let h = 0; h < 24; h++) {
		for (let m = 0; m < 60; m += 15) {
			const time = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
			const option = new Option(time, time)
			selectElement.add(option)
		}
	}
}

populateTimes(startSelect)
populateTimes(endSelect)

//end hour validation & blocking earlier end time

function updateEndOptions(event) {
	const [startH, startM] = event.target.value.split(':').map(Number)
	const startTotalMinutes = startH * 60 + startM

	Array.from(endSelect.options).forEach(option => {
		const [optH, optM] = option.value.split(':').map(Number)
		const optTotalMinutes = optH * 60 + optM

		option.disabled = optTotalMinutes <= startTotalMinutes
	})
}

//opening form by pressing time in the calendar (week view)

const openFormWithData = (date, time) => {
	addEventForm.reset()
	addEventForm.classList.add('form-visible')
	eventDate.value = date
	startSelect.value = time
	const [h, m] = time.split(':').map(Number)
	const endH = (h + 1).toString().padStart(2, '0')
	const endTime = `${endH}:${m.toString().padStart(2, '0')}`
	endSelect.value = endTime

	usersEventDate = date
	usersStartTime = time
	usersEndTime = endTime

	updateEndOptions({ target: { value: time } })
}

const openFormWithDateOnly = date => {
	addEventForm.reset()
	addEventForm.classList.add('form-visible')
	eventDate.value = date
	usersEventDate = date
	usersStartTime = startSelect.value
	usersEndTime = endSelect.value
	usersColor = colorSelect.value
}

//getting form data

let usersEventTitle
let usersEventDate
let usersStartTime
let usersEndTime
let usersColor

const getEventTitle = event => {
	usersEventTitle = event.target.value
}
const getEventDate = event => {
	usersEventDate = event.target.value
}
const getEventStartTime = event => {
	usersStartTime = event.target.value
}
const getEventEndTime = event => {
	usersEndTime = event.target.value
}
const getEventColor = event => {
	usersColor = event.target.value
}

//creating event from collected data & cleanup after

const handleEventForm = event => {
	event.preventDefault()
	const existingEventsJSON = localStorage.getItem('events')
	const allEvents = existingEventsJSON ? JSON.parse(existingEventsJSON) : []

	const eventObj = {
		id: currentEditingEventId || Date.now().toString(),
		title: eventFormTitle.value,
		date: eventDate.value,
		startTime: startSelect.value,
		endTime: endSelect.value,
		color: colorSelect.value,
		teamOne: teamOneInput.value,
		teamTwo: teamTwoInput.value,
		isNotTeamSport: notTeamSportCheckbox.checked,
		note: eventNoteTextarea.value,
	}

	if (!eventObj.title) {
		alert('Please enter a title')
		return
	}

	if (currentEditingEventId) {
		const index = allEvents.findIndex(e => e.id === currentEditingEventId)
		if (index !== -1) {
			allEvents[index] = eventObj
		}
	} else {
		allEvents.push(eventObj)
	}

	//save events in local storage function

	const saveEventsToLocalStorage = eventsArray => {
		try {
			const stringifiedEvents = JSON.stringify(eventsArray)
			localStorage.setItem('events', stringifiedEvents)
		} catch (error) {
			console.log('stringify events failed', error)
		}
	}

	saveEventsToLocalStorage(allEvents)
	currentEditingEventId = null
	updateCalendarView()
	closeEventForm()
	addEventForm.reset()
}

const cancelForm = () => {
	addEventForm.reset()
	currentEditingEventId = null
	deleteEventBtn.classList.add('inactive')
	closeEventForm()
}

//open form to edit

const openEditForm = eventData => {
	addEventForm.classList.add('form-visible')
	deleteEventBtn.classList.remove('inactive')

	eventFormTitle.value = eventData.title

	const formattedDate = eventData.date
	eventDate.value = formattedDate
	startSelect.value = eventData.startTime
	updateEndOptions({ target: { value: eventData.startTime } })
	endSelect.value = eventData.endTime
	colorSelect.value = eventData.color
	teamOneInput.value = eventData.teamOne || ''
	teamTwoInput.value = eventData.teamTwo || ''
	notTeamSportCheckbox.checked = eventData.isNotTeamSport || false
	eventNoteTextarea.value = eventData.note || ''

	currentEditingEventId = eventData.id

	usersEventTitle = eventData.title
	usersEventDate = formattedDate
	usersStartTime = eventData.startTime
	usersEndTime = eventData.endTime

	if (notTeamSportCheckbox.checked) {
		teamOneInput.disabled = true
		teamTwoInput.disabled = true
		teamOneInput.classList.add('input-disabled')
		teamTwoInput.classList.add('input-disabled')
	} else {
		teamOneInput.disabled = false
		teamTwoInput.disabled = false
		teamOneInput.classList.remove('input-disabled')
		teamTwoInput.classList.remove('input-disabled')
	}

	currentEditingEventId = eventData.id
}

//delete event

const deleteEvent = () => {
	if (!currentEditingEventId) return

	const existingEventsJSON = localStorage.getItem('events')
	let allEvents = existingEventsJSON ? JSON.parse(existingEventsJSON) : []

	allEvents = allEvents.filter(event => event.id !== currentEditingEventId)
	localStorage.setItem('events', JSON.stringify(allEvents))

	cancelForm()
	updateCalendarView()
}

//nav listeners

hamburgerBtn.addEventListener('click', showNavList)

previousBtns.forEach(btn => {
	btn.addEventListener('click', () => {
		mapsCalendar(-1)
	})
})

forwardBtns.forEach(btn => {
	btn.addEventListener('click', () => {
		mapsCalendar(1)
	})
})

todayBtns.forEach(btn => {
	btn.addEventListener('click', () => {
		currentViewDate = new Date()
		updateCalendarView()
	})
})

viewSelectors.forEach(selector => {
	selector.addEventListener('change', changeCalendarView)
})

window.addEventListener('resize', smallWeekDays)

//form event listeners
createEventBtns.forEach(btn => {
	btn.addEventListener('click', () => {
		toggleEventForm()

		// OPCJONALNIE: Zamknij menu mobilne po kliknięciu "Add event"
		if (navList.classList.contains('show-items')) {
			showNavList()
		}
	})
})
closeFormBtn.addEventListener('click', closeEventForm)
eventFormTitle.addEventListener('change', getEventTitle)
startSelect.addEventListener('change', updateEndOptions)
endSelect.addEventListener('change', getEventEndTime)
startSelect.addEventListener('change', getEventStartTime)
eventDate.addEventListener('change', getEventDate)
colorSelect.addEventListener('change', getEventColor)
addEventForm.addEventListener('submit', handleEventForm)
closeFormBtn.addEventListener('click', cancelForm)
deleteEventBtn.addEventListener('click', deleteEvent)
//calendar init
updateCalendarView()
smallWeekDays()
