pub mod detection;
pub mod launch;

use serde::{Serialize, Deserialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Browser {
    pub id: String,
    pub name: String,
    pub executable_path: String,
}
