import Note from './Note'

const Course = ({ course }) => (
  <div>
    <Header course={course} />
    <Content parts={course.parts} />
  </div>
)

const Header = ({ course }) => (
  <div>
    <h1>{course.name}</h1>
  </div>
)

const Content = ({ parts }) => 
{
  let total = parts.reduce((sum, part) => sum + part.exercises, 0)

  return (
    <div>
      {parts.map(part => (
        <Note key={part.id} part={part} />
      ))}
      <strong>total of {total} exercises</strong>
      </div>
  )
}

export default Course