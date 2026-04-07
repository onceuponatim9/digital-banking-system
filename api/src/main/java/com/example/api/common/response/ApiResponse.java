package com.example.api.common.response;

public class ApiResponse<T> {

    private boolean success;
    private T data;

    // 기존 생성자 (성공 응답용) 그대로 두기
    public ApiResponse(T data) {
        this.success = true;
        this.data = data;
    }

    // 새로 추가: 성공/실패를 직접 지정하는 생성자
    public ApiResponse(boolean success, T data) {
        this.success = success;
        this.data = data;
    }

    public boolean isSuccess() {
        return success;
    }

    public T getData() {
        return data;
    }
}
