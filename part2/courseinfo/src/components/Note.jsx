const Note = ({ part }) => {
  return (
    <div>
      {part.name}: {part.exercises}
    </div>
  )
}

export default Note