import { useState, useEffect } from 'react';
import personService from './services/persons';
import Notification from './components/Notification';

const Filter = ({ filter, setFilter }) => {
  return (
    <>
      filter shown with <input value={filter} onChange={(event) => setFilter(event.target.value)} />
    </>
  );
};

const PersonForm = ({ newName, setNewName, newNumber, setNewNumber, handleSubmit }) => {
  return (
    <>
      <form onSubmit={handleSubmit}>
        <div>
          name: <input value={newName} onChange={(event) => setNewName(event.target.value)} />
        </div>
        <div>
          number: <input value={newNumber} onChange={(event) => setNewNumber(event.target.value)} />
        </div>
        <div>
          <button type="submit">add</button>
        </div>
      </form>
    </>
  );
};

const Persons = ({ persons, filter, handleDelete }) => {
  const filteredPersons = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <>
      {filteredPersons.map((person) => (
        <p key={person.id}>
          {person.name} {person.number}
          <button onClick={() => handleDelete(person.id)}>delete</button>
        </p>
      ))}
    </>
  );
};

const App = () => {
  const [persons, setPersons] = useState([]);
  const [newName, setNewName] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [filter, setFilter] = useState('');
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3001/persons')
      .then((response) => response.json())
      .then((data) => setPersons(data));
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    let personExists = false;
    persons.forEach((person) => {
      if (person.name === newName) {
        personExists = true;
        if (
          confirm(
            `${newName} is already added to phonebook, replace the old number with a new one?`,
          )
        ) {
          personService
            .update(person.id, { ...person, number: newNumber })
            .then((returnedPerson) => {
              setNotification({
                message: `Number updated for ${returnedPerson.name}`,
                type: 'success',
              });
              setTimeout(() => setNotification(null), 5000);
              setPersons(persons.map((p) => (p.id !== person.id ? p : returnedPerson)));
              setNewName('');
              setNewNumber('');
            })
            .catch((error) => {
              setNotification({
                message: `Information of ${person.name} has already been removed from server`,
                type: 'error',
              });
              setTimeout(() => setNotification(null), 5000);
              setPersons(persons.filter((p) => p.id !== person.id));
            });
        }
      }
    });

    if (!personExists) {
      personService.create({ name: newName, number: newNumber }).then((returnedPerson) => {
        setPersons(persons.concat(returnedPerson));
        setNewName('');
        setNewNumber('');
        setNotification({ message: `Number added for ${returnedPerson.name}`, type: 'success' });
        setTimeout(() => setNotification(null), 5000);
      });
    }
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this person?')) {
      personService
        .remove(id)
        .then(() => {
          setPersons(persons.filter((person) => person.id !== id));
        })
        .catch((error) => {
          setNotification({
            message: `Information of this person has already been removed from server`,
            type: 'error',
          });
          setTimeout(() => setNotification(null), 5000);
          setPersons(persons.filter((person) => person.id !== id));
        });
    }
  };

  return (
    <div>
      <h2>Phonebook</h2>
      {notification && <Notification message={notification.message} type={notification.type} />}
      <Filter filter={filter} setFilter={setFilter} />
      <h2>add a new</h2>
      <PersonForm
        newName={newName}
        setNewName={setNewName}
        newNumber={newNumber}
        setNewNumber={setNewNumber}
        handleSubmit={handleSubmit}
      />
      <h2>Numbers</h2>
      <Persons persons={persons} filter={filter} handleDelete={handleDelete} />
    </div>
  );
};

export default App;
