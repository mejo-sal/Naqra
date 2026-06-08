import '../../styles/global.css';

function CardShell({ children }){
  return (
    <div className="card auth-card p-4">
      {children}
    </div>
  )
}

export default CardShell;

