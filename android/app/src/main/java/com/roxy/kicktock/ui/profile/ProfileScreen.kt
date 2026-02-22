package com.roxy.kicktock.ui.profile

import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import coil.compose.AsyncImage
import com.roxy.kicktock.R
import com.roxy.kicktock.data.model.UserResponse
import com.roxy.kicktock.data.model.VideoResponse

@Composable
fun ProfileScreen(
    userId: Int,
    onBack: () -> Unit,
    viewModel: ProfileViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    LaunchedEffect(userId) {
        viewModel.loadProfile(userId)
    }

    ProfileContent(
        state = state,
        onBack = onBack,
        onFollowClick = { viewModel.toggleFollow(userId) },
        isOwnProfile = false
    )
}

@Composable
fun MyProfileScreen(
    onBack: () -> Unit,
    onLogout: () -> Unit,
    onEditProfile: () -> Unit,
    viewModel: ProfileViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var videoToDelete by remember { mutableStateOf<VideoResponse?>(null) }

    LaunchedEffect(Unit) {
        viewModel.loadMyProfile()
    }

    // Диалог удаления
    videoToDelete?.let { video ->
        AlertDialog(
            onDismissRequest = { videoToDelete = null },
            title = { Text("Удалить видео?") },
            text = { Text("\"${video.title}\" будет удалено навсегда") },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.deleteVideo(video.id)
                        videoToDelete = null
                    }
                ) {
                    Text("Удалить", color = Color.Red)
                }
            },
            dismissButton = {
                TextButton(onClick = { videoToDelete = null }) {
                    Text("Отмена")
                }
            }
        )
    }

    ProfileContent(
        state = state,
        onBack = onBack,
        onFollowClick = null,
        isOwnProfile = true,
        onLogout = {
            viewModel.logout()
            onLogout()
        },
        onVideoLongClick = { video -> videoToDelete = video },
        onEditProfile = onEditProfile
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileContent(
    state: ProfileState,
    onBack: () -> Unit,
    onFollowClick: (() -> Unit)?,
    isOwnProfile: Boolean,
    onLogout: (() -> Unit)? = null,
    onVideoLongClick: ((VideoResponse) -> Unit)? = null,
    onEditProfile: (() -> Unit)? = null
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(state.user?.username ?: "Profile") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, "Back")
                    }
                },
                actions = {
                    if (isOwnProfile && onLogout != null) {
                        TextButton(onClick = onLogout) {
                            Text("Выйти", color = Color.Red)
                        }
                    }
                }
            )
        }
    ) { padding ->
        when {
            state.isLoading -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(padding),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator()
                }
            }
            state.error != null -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(padding),
                    contentAlignment = Alignment.Center
                ) {
                    Text(state.error)
                }
            }
            state.user != null -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(padding)
                ) {
                    ProfileHeader(
                        user = state.user,
                        isFollowing = state.isFollowing,
                        onFollowClick = onFollowClick,
                        isOwnProfile = isOwnProfile,
                        onEditProfile = onEditProfile
                    )

                    HorizontalDivider()

                    VideoGrid(
                        videos = state.videos,
                        isOwnProfile = isOwnProfile,
                        onLongClick = if (isOwnProfile) onVideoLongClick else null
                    )
                }
            }
        }
    }
}

@Composable
fun ProfileHeader(
    user: UserResponse,
    isFollowing: Boolean,
    onFollowClick: (() -> Unit)?,
    isOwnProfile: Boolean,
    onEditProfile: (() -> Unit)? = null
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        AsyncImage(
            model = user.avatarUrl,
            contentDescription = "Avatar",
            modifier = Modifier
                .size(80.dp)
                .clip(CircleShape)
                .background(MaterialTheme.colorScheme.surfaceVariant),
            contentScale = ContentScale.Crop,
            placeholder = painterResource(R.drawable.ic_profile_pic),
            error = painterResource(R.drawable.ic_profile_pic)
        )

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = "@${user.username}",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )

        user.bio?.let {
            Text(
                text = it,
                style = MaterialTheme.typography.bodyMedium,
                color = Color.Gray
            )
        }

        Spacer(modifier = Modifier.height(16.dp))

        Row(
            horizontalArrangement = Arrangement.spacedBy(32.dp)
        ) {
            StatItem(count = user._count?.following ?: 0, label = "Following")
            StatItem(count = user._count?.followedBy ?: 0, label = "Followers")
            StatItem(count = user._count?.videos ?: 0, label = "Videos")
        }

        if (!isOwnProfile && onFollowClick != null) {
            Spacer(modifier = Modifier.height(16.dp))
            Button(
                onClick = onFollowClick,
                colors = if (isFollowing) {
                    ButtonDefaults.outlinedButtonColors()
                } else {
                    ButtonDefaults.buttonColors()
                }
            ) {
                Text(if (isFollowing) "Unfollow" else "Follow")
            }
        }

        if (isOwnProfile && onEditProfile != null) {
            Spacer(modifier = Modifier.height(16.dp))
            OutlinedButton(
                onClick = onEditProfile,
                modifier = Modifier.fillMaxWidth(0.5f)
            ) {
                Text("Edit Profile")
            }
        }
    }
}

@Composable
fun StatItem(count: Int, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = count.toString(),
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall,
            color = Color.Gray
        )
    }
}

@Composable
fun VideoGrid(
    videos: List<VideoResponse>,
    isOwnProfile: Boolean,
    onLongClick: ((VideoResponse) -> Unit)? = null
) {
    if (videos.isEmpty()) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(200.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "No videos yet",
                color = Color.Gray,
                textAlign = TextAlign.Center
            )
        }
    } else {
        LazyVerticalGrid(
            columns = GridCells.Fixed(3),
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(1.dp)
        ) {
            items(videos) { video ->
                VideoThumbnail(
                    video = video,
                    onLongClick = if (isOwnProfile) { { onLongClick?.invoke(video) } } else null
                )
            }
        }
    }
}

@Composable
fun VideoThumbnail(
    video: VideoResponse,
    onLongClick: (() -> Unit)? = null
) {
    Box(
        modifier = Modifier
            .aspectRatio(9f / 16f)
            .padding(1.dp)
            .background(Color.DarkGray)
            .combinedClickable(
                onClick = { /* Без действия — только отображение */ },
                onLongClick = onLongClick
            )
    ) {
        AsyncImage(
            model = video.thumbnailUrl,
            contentDescription = video.title,
            modifier = Modifier.fillMaxSize(),
            contentScale = ContentScale.Crop,
            placeholder = painterResource(R.drawable.ic_profile_pic),
            error = painterResource(R.drawable.ic_profile_pic)
        )

        // Показываем количество просмотров
        Box(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .padding(4.dp)
        ) {
            Text(
                text = "${video.views} views",
                style = MaterialTheme.typography.labelSmall,
                color = Color.White
            )
        }
    }
}