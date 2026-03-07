export const revalidate = 3600; // invalidate every hour

export default async function TestPage() {
  const todos = await fetch("https://jsonplaceholder.typicode.com/todos").then(
    (res) => res.json(),
  );
  return (
    <div>
      <h1 className="text-3xl font-bold">Test</h1>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 container mx-auto">
        {todos.map((todo: any) => (
          <li className="border p-4" key={todo.id}>
            {todo.title}
          </li>
        ))}
      </ul>
    </div>
  );
}
