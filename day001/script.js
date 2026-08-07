const title = document.querySelector('.input-title')
const description = document.querySelector('.note-description')
const button = document.querySelector('.submit-btn')
const container = document.querySelector('.container')

button.addEventListener('click', () => {
    const inputTitle = title.value
    const inputDescription = description.value
    addNotes(inputTitle, inputDescription)
})

const noteArr = []

const addNotes = (t, d) => {
    const noteObj = {
        title: t,
        description: d,
        id: Date.now(),
    }

    noteArr.push(noteObj)
    const renderNoteIndex = noteArr.length - 1

    render(noteArr[renderNoteIndex])

    title.value = ''
    description.value = ''
}

const render = (currentObj) => {
    const noteBox = document.createElement('div')
    noteBox.classList.add('note')
    const notetitle = document.createElement('h2')
    notetitle.textContent = currentObj.title
    const noteDescription = document.createElement('p')
    noteDescription.textContent = currentObj.description
    const deletBtn = document.createElement('button')
    deletBtn.textContent = 'Delet note'
    deletBtn.addEventListener('click',()=> clearBtn(currentObj.id) )

    container.appendChild(noteBox)
    noteBox.append(notetitle, noteDescription, deletBtn)

}

const clearBtn = (id)=>{
const note = noteArr.find((note)=>{
    if(id === noteArr.id){
      const index = noteArr.findIndex(id)
      noteArr.slice(index , 1)
    }
})
}