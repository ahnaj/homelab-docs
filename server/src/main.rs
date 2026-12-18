use axum::{Json, Router, http::header::CACHE_CONTROL, routing::get};
use std::{collections::BTreeMap, env, net::SocketAddr, sync::{Arc, RwLock}, time::{Duration, SystemTime, UNIX_EPOCH}};
use tokio::{net::{TcpListener, TcpStream}, task::JoinSet, time::{interval, timeout}};
use tower_http::{services::ServeDir, trace::TraceLayer};

// Guest ID, LAN address suffix and service port. Visitors cannot supply targets.
const SERVICES: [(u16, u8, u16); 11] = [
    (100, 20, 53), (101, 120, 3000), (102, 252, 3000),
    (103, 21, 8443), (104, 102, 8443), (105, 213, 3000),
    (106, 206, 9090), (107, 230, 9221), (108, 253, 443),
    (109, 121, 3000), (200, 254, 631),
];

type Snapshot = (u64, BTreeMap<u16, bool>);

async fn monitor(latest: Arc<RwLock<Snapshot>>, port: u16) {
    let mut timer = interval(Duration::from_secs(30));
    loop {
        timer.tick().await;
        let mut checks = JoinSet::new();
        for (id, host, service_port) in SERVICES {
            let address = if id == 109 {
                SocketAddr::from(([127, 0, 0, 1], port))
            } else {
                SocketAddr::from(([192, 168, 2, host], service_port))
            };
            checks.spawn(async move {
                let result = timeout(Duration::from_secs(3), TcpStream::connect(address)).await;
                (id, matches!(result, Ok(Ok(_))))
            });
        }
        let mut results = BTreeMap::new();
        while let Some(Ok((id, up))) = checks.join_next().await {
            results.insert(id, up);
        }
        let checked = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs();
        *latest.write().unwrap() = (checked, results);
    }
}

#[tokio::main]
async fn main() {
    let port = env::var("PORT").ok().and_then(|value| value.parse().ok()).unwrap_or(3000);
    let listener = TcpListener::bind(SocketAddr::from(([0, 0, 0, 0], port))).await.unwrap();
    let latest = Arc::new(RwLock::new(Snapshot::default()));
    tokio::spawn(monitor(latest.clone(), port));
    let app = Router::new()
        .route("/api/services", get(move || async move {
            ([(CACHE_CONTROL, "no-store")], Json(latest.read().unwrap().clone()))
        }))
        .fallback_service(ServeDir::new("/site").append_index_html_on_directories(true))
        .layer(TraceLayer::new_for_http());
    axum::serve(listener, app).await.unwrap();
}
