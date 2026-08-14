import { ref, onMounted, onUnmounted } from 'vue';
import { SpeechPlayer } from 'openai-speech-stream-player';
import { ttsConversation } from '@/api/chat';
import { ElMessage } from 'element-plus';

export const useSpeech = (content: string) => {
  const audioRef = ref<HTMLAudioElement | null>(null);
  const player = ref<SpeechPlayer>();
  const isPlaying = ref(false);
  const abortController = ref<AbortController | null>(null);

  // 过滤文本内容
  const filterText = (text: string) => {
    return text
      .replace(/<think>[\s\S]*?<\/think>/g, '') // 去除 think 标签及其内部内容
      .replace(/<br\s*\/?>/g, ' ') // 替换 br 为空格
      .replace(/\n/g, ' ') // 替换换行为空格
      .replace(/\[ID:\d+\]/g, '') // 去除 [ID:11] 类似的引用
      .trim();
  };

  const initialize = async () => {
    if (!audioRef.value) return;

    // 如果之前已有 player，先销毁
    if (player.value && !player.value.destroyed) {
      try {
        player.value.destroy();
      } catch (e) {
        console.warn('Silent destroy error:', e);
      }
    }

    // 彻底重置音频元素状态，脱离旧的 MediaSource
    try {
      audioRef.value.pause();
      audioRef.value.src = '';
      audioRef.value.load();
    } catch {
      // 忽略重置错误
    }

    player.value = new SpeechPlayer({
      audio: audioRef.value,
      onPlaying: () => {
        isPlaying.value = true;
      },
      onPause: () => {
        isPlaying.value = false;
      },
      onChunkEnd: () => {},
      mimeType: MediaSource.isTypeSupported('audio/mpeg') ? 'audio/mpeg' : 'audio/mp4; codecs="mp4a.40.2"',
    });
    await player.value.init();
  };

  const speech = async () => {
    try {
      const filteredContent = filterText(content);
      if (!filteredContent) return;

      // 每次播放都重新初始化 player 以确保状态干净
      await initialize();

      // 每次开始前创建新的 AbortController
      abortController.value = new AbortController();

      // ttsConversation 返回的是原始 Response 对象
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = (await ttsConversation({ text: filteredContent })) as any as Response;

      // 检查 Content-Type 如果是 JSON 则可能是错误详情
      const contentType = res.headers.get('Content-Type');
      if (contentType && contentType.includes('application/json')) {
        const json = await res.json();
        if (json && json.code !== 0) {
          ElMessage.error(json.message || '语音生成失败');
          isPlaying.value = false;
          return;
        }
      }

      // 如果是音频流或正常的响应 则喂给播放器
      if (res.ok && player.value && !player.value.destroyed) {
        await player.value.feedWithResponse(res);
      } else if (!res.ok) {
        ElMessage.error('语音播放失败');
        isPlaying.value = false;
      }
    } catch (error: unknown) {
      // 忽略主动停止引发的错误
      const isAborted = error instanceof Error && (error.name === 'AbortError' || error.message.includes('destroyed'));
      if (isAborted) {
        console.log('TTS playback stopped');
      } else {
        console.error('播放语音失败:', error);
        const errMsg = error instanceof Error ? error.message : '播放语音失败';
        ElMessage.error(errMsg);
      }
      isPlaying.value = false;
    } finally {
      abortController.value = null;
    }
  };

  const handleRead = async () => {
    if (isPlaying.value) {
      isPlaying.value = false;
      // 彻底停止：中断请求并销毁播放器状态
      if (abortController.value) {
        try {
          abortController.value.abort();
        } catch {
          // 静默处理捕获
        }
      }

      if (player.value && !player.value.destroyed) {
        try {
          player.value.destroy();
        } catch {
          // 静默处理
        }
      }

      if (audioRef.value) {
        try {
          audioRef.value.pause();
          audioRef.value.currentTime = 0;
        } catch {
          // 静默处理
        }
      }
    } else {
      isPlaying.value = true;
      await speech();
    }
  };

  onMounted(() => {
    // 确保在音频元素挂载后初始化
    setTimeout(initialize, 0);
  });

  onUnmounted(() => {
    player.value?.pause();
  });

  return { audioRef, handleRead, isPlaying };
};
