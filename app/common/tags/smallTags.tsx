type SmallTagProps = {
  status: string
}

export default function SmallTag({status}:SmallTagProps){
  return(
    <div className={`bg-${status} rounded-xs`}>
      <p>{status}</p>
    </div>
  )
}
