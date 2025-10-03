class UserDTO {
  constructor(user) {
    this.id = user._id || user.id;
    this.nombre = user.first_name && user.last_name 
                    ? `${user.first_name} ${user.last_name}` 
                    : user.nombre;
    this.email = user.email;
    this.rol = user.rol;
    this.age = user.age;
  }
}

export default UserDTO;