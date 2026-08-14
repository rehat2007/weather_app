const title = document.querySelector('.input-title')
const description = document.querySelector('.note-description')
const button = document.querySelector('.submit-btn')
const container = document.querySelector('.container')
const editInput = document.querySelector('.edit-input-title')
const editdescription = document.querySelector('.edit-note-description')

button.addEventListener('click', () => {
    const inputTitle = title.value
    const inputDescription = description.value
    addNotes(inputTitle, inputDescription)
})

const noteArr = []
console.log(noteArr);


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
    deletBtn.classList.add('del')
    deletBtn.textContent = 'Delet note'
    const editBtn = document.createElement('a')
    editBtn.textContent = 'Edit Note'


    editBtn.addEventListener('click', () => {
        editBtn.href = './edit.html'
       window.location.href = `index.js? titile = ${encodeURIComponent(currentObj.title)}`
        
    })


    deletBtn.addEventListener('click', () => {
        const index = noteArr.findIndex((note) => note.id == currentObj.id);
        noteArr.splice(index, 1)
        const seclectedNote = deletBtn.parentElement
        seclectedNote.remove()
    })



    container.appendChild(noteBox)
    noteBox.append(notetitle, noteDescription, deletBtn, editBtn)

}





